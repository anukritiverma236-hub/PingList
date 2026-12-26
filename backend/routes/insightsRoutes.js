
const express = require('express')
const router = express.Router()

const Task = require('../models/Task')
const Habit = require('../models/Habit')
const Routine = require('../models/Routine')
const FocusSession = require('../models/FocusSession')
const authMiddleware = require('../middleware/authMiddleware')

router.use(authMiddleware)

const getDateKey = (date) => {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
  }).format(new Date(date))
}

const getDateRange = (period) => {
  const today = getDateKey(new Date())
  const end = new Date(`${today}T00:00:00+05:30`)
  const start = new Date(end)

  start.setDate(start.getDate() - (period === 'month' ? 29 : 6))

  const dates = []

  for (
    let date = new Date(start);
    date <= end;
    date.setDate(date.getDate() + 1)
  ) {
    dates.push(getDateKey(date))
  }

  return { dates, today }
}

const percentage = (completed, total) => {
  if (!total) return 0
  return Math.round((completed / total) * 100)
}

router.get('/', async (req, res) => {
  try {
    const period = req.query.period === 'month'
      ? 'month'
      : 'week'

    const { dates, today } = getDateRange(period)

    const startDate = new Date(
      `${dates[0]}T00:00:00+05:30`
    )

    const endDate = new Date(
      `${today}T23:59:59.999+05:30`
    )

    const userId = req.user._id

    const [
      tasks,
      habits,
      routines,
      sessions,
    ] = await Promise.all([
      Task.find({ user: userId }).lean(),
      Habit.find({ user: userId }).lean(),
      Routine.find({ user: userId }).lean(),
      FocusSession.find({
        user: userId,
        startedAt: {
          $gte: startDate,
          $lte: endDate,
        },
      }).lean(),
    ])

    // TASK ANALYTICS
    const completedTasks = tasks.filter(
      task => task.completed
    )

    const periodTasks = tasks.filter(task =>
      task.createdAt &&
      new Date(task.createdAt) >= startDate &&
      new Date(task.createdAt) <= endDate
    )

    const completedInPeriod = completedTasks.filter(task =>
      task.updatedAt &&
      new Date(task.updatedAt) >= startDate &&
      new Date(task.updatedAt) <= endDate
    )

    const pendingTasks = tasks.filter(
      task => !task.completed
    )

    const overdueTasks = pendingTasks.filter(task =>
      task.dueDate &&
      getDateKey(task.dueDate) < today
    )

    // HABIT ANALYTICS
    const habitCheckIns = habits.reduce(
      (total, habit) => {
        const completedDates = habit.completedDates || []

        return total + completedDates.filter(date =>
          dates.includes(date)
        ).length
      },
      0
    )

    const possibleHabitCheckIns = habits.reduce(
      (total, habit) => {
        return total + dates.filter(date => {
          if (date > today) return false

          const day = new Date(
            `${date}T00:00:00+05:30`
          ).getDay()

          return habit.createdAt
            ? new Date(habit.createdAt) <= new Date(
                `${date}T23:59:59+05:30`
              )
            : true
        }).length
      },
      0
    )

    const habitRate = percentage(
      habitCheckIns,
      possibleHabitCheckIns
    )

    // ROUTINE ANALYTICS
    const routineCheckIns = routines.reduce(
      (total, routine) => {
        return total + (routine.completedDates || [])
          .filter(date => dates.includes(date)).length
      },
      0
    )

    const possibleRoutineCheckIns = routines.reduce(
      (total, routine) => {
        const eligibleDates = dates.filter(date => {
          if (date > today) return false

          const day = new Date(
            `${date}T00:00:00+05:30`
          ).getDay()

          if (
            routine.frequency === 'weekly' &&
            !routine.daysOfWeek?.includes(day)
          ) {
            return false
          }

          if (
            routine.createdAt &&
            new Date(routine.createdAt) >
              new Date(`${date}T23:59:59+05:30`)
          ) {
            return false
          }

          return true
        })

        return total + eligibleDates.length
      },
      0
    )

    const routineRate = percentage(
      routineCheckIns,
      possibleRoutineCheckIns
    )

    // FOCUS ANALYTICS
    const focusSessions = sessions.filter(
      session => session.type === 'focus'
    )

    const totalFocusMinutes = focusSessions.reduce(
      (total, session) =>
        total + (session.completedDuration || 0),
      0
    )

    const completedFocusSessions = focusSessions.filter(
      session => session.completed
    ).length

    // DAILY ACTIVITY
    const dailyActivity = dates.map(date => {
      const dateTasks = completedInPeriod.filter(
        task => getDateKey(task.updatedAt) === date
      )

      const dateFocus = focusSessions.filter(
        session => getDateKey(session.startedAt) === date
      )

      const dateHabits = habits.reduce(
        (total, habit) =>
          total + (
            (habit.completedDates || []).includes(date)
              ? 1
              : 0
          ),
        0
      )

      const dateRoutines = routines.reduce(
        (total, routine) =>
          total + (
            (routine.completedDates || []).includes(date)
              ? 1
              : 0
          ),
        0
      )

      return {
        date,
        label: new Date(
          `${date}T12:00:00+05:30`
        ).toLocaleDateString('en-IN', {
          weekday: 'short',
          day: 'numeric',
        }),
        tasks: dateTasks.length,
        focusMinutes: dateFocus.reduce(
          (total, session) =>
            total + (session.completedDuration || 0),
          0
        ),
        habits: dateHabits,
        routines: dateRoutines,
        activity:
          dateTasks.length +
          dateHabits +
          dateRoutines +
          dateFocus.length,
      }
    })

    const bestDay = dailyActivity.reduce(
      (best, day) =>
        day.activity > (best?.activity || 0)
          ? day
          : best,
      null
    )

    // OVERALL PRODUCTIVITY SCORE
    const taskScore = percentage(
      completedInPeriod.length,
      periodTasks.length
    )

    const focusScore = Math.min(
      100,
      Math.round(
        (totalFocusMinutes /
          (period === 'month' ? 600 : 150)) * 100
      )
    )

    const productivityScore = Math.round(
      taskScore * 0.4 +
      habitRate * 0.3 +
      focusScore * 0.3
    )

    res.status(200).json({
      period,
      today,

      summary: {
        totalTasks: tasks.length,
        completedTasks: completedTasks.length,
        pendingTasks: pendingTasks.length,
        overdueTasks: overdueTasks.length,
        tasksCreated: periodTasks.length,
        tasksCompleted: completedInPeriod.length,
        taskCompletionRate: percentage(
          completedInPeriod.length,
          periodTasks.length
        ),

        totalHabits: habits.length,
        habitCheckIns,
        habitRate,

        totalRoutines: routines.length,
        routineCheckIns,
        routineRate,

        totalFocusMinutes,
        totalFocusHours: Number(
          (totalFocusMinutes / 60).toFixed(1)
        ),
        totalFocusSessions: focusSessions.length,
        completedFocusSessions,

        productivityScore,
      },

      dailyActivity,
      bestDay,
    })
  } catch (error) {
    console.error('Insights error:', error)

    res.status(500).json({
      message: 'Unable to generate productivity insights.',
    })
  }
})

module.exports = router
