
const cron = require('node-cron')
const Task = require('../models/Task')
const {
  createAndSendNotification,
} = require('./notificationService')

const TIMEZONE = 'Asia/Kolkata'

// Convert a date-only task deadline into 9 PM IST.
const getDeadline = (dueDate) => {
  const dateKey = new Date(dueDate).toISOString().slice(0, 10)

  // 9 PM IST is 3:30 PM UTC.
  return new Date(`${dateKey}T15:30:00.000Z`)
}

// Get today's calendar date in the configured timezone.
const getTodayKey = () => {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date())

  const values = {}

  parts.forEach((part) => {
    if (part.type !== 'literal') {
      values[part.type] = part.value
    }
  })

  return `${values.year}-${values.month}-${values.day}`
}

// Start of today in IST, represented as a UTC Date.
const getTodayStart = () => {
  return new Date(`${getTodayKey()}T00:00:00+05:30`)
}

const sendTaskReminder = async (task, reminderType) => {
  let field
  let title
  let message

  if (reminderType === '24h') {
    field = 'reminder24SentAt'
    title = 'Task due tomorrow'
    message = `"${task.title}" is due tomorrow at 9:00 PM.`
  } else if (reminderType === '1h') {
    field = 'reminder1hSentAt'
    title = 'Task due in one hour'
    message = `"${task.title}" is due today at 9:00 PM.`
  } else {
    field = 'overdueLastSentAt'
    title = 'Overdue task reminder'
    message = `"${task.title}" is overdue. Complete it when you can.`
  }

  // Claim the reminder before sending so repeated scheduler
  // runs do not create duplicate notifications.
  const filter = {
    _id: task._id,
    completed: false,
  }

  if (reminderType === 'overdue') {
    filter.$or = [
      { overdueLastSentAt: null },
      { overdueLastSentAt: { $lt: getTodayStart() } },
    ]
  } else {
    filter[field] = null
  }

  const claimedTask = await Task.findOneAndUpdate(
    filter,
    { $set: { [field]: new Date() } },
    { new: true }
  )

  if (!claimedTask) return

  try {
    await createAndSendNotification({
      userId: task.user,
      title,
      message,
      type: 'task',
      link: '/dashboard',
    })

    console.log(
      `Task reminder sent: ${reminderType} - ${task.title}`
    )
  } catch (error) {
    // Allow a later scheduler run to retry if saving failed.
    await Task.updateOne(
      { _id: task._id },
      { $set: { [field]: null } }
    )

    console.error(
      `Unable to create task reminder for "${task.title}":`,
      error.message
    )
  }
}

const checkTaskReminders = async () => {
  const now = new Date()

  try {
    const tasks = await Task.find({
      completed: false,
      dueDate: { $ne: null },
    })

    for (const task of tasks) {
      const deadline = getDeadline(task.dueDate)

      const reminder24At = new Date(
        deadline.getTime() - 24 * 60 * 60 * 1000
      )

      const reminder1hAt = new Date(
        deadline.getTime() - 60 * 60 * 1000
      )

      // 24-hour reminder: between its scheduled time
      // and the one-hour reminder.
      if (
        !task.reminder24SentAt &&
        now >= reminder24At &&
        now < reminder1hAt
      ) {
        await sendTaskReminder(task, '24h')
      }

      // One-hour reminder: between 8 PM and 9 PM IST.
      if (
        !task.reminder1hSentAt &&
        now >= reminder1hAt &&
        now < deadline
      ) {
        await sendTaskReminder(task, '1h')
      }

      // Overdue reminders begin at 9 AM IST on the
      // calendar day after the task deadline.
      const overdueStart = new Date(
        deadline.getTime() + 12 * 60 * 60 * 1000
      )

      if (
        now >= overdueStart &&
        (!task.overdueLastSentAt ||
          task.overdueLastSentAt < getTodayStart())
      ) {
        await sendTaskReminder(task, 'overdue')
      }
    }
  } catch (error) {
    console.error('Task reminder scheduler error:', error.message)
  }
}

const startTaskReminderScheduler = () => {
  console.log('Task reminder scheduler started.')

  // Check once immediately when the backend starts.
  checkTaskReminders()

  // Then check every minute using Indian Standard Time.
  cron.schedule(
    '* * * * *',
    checkTaskReminders,
    { timezone: TIMEZONE }
  )
}

module.exports = {
  startTaskReminderScheduler,
  checkTaskReminders,
}
