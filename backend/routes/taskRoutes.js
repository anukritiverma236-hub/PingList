
const express = require('express')
const Task = require('../models/Task')
const protect = require('../middleware/authMiddleware')

const router = express.Router()

router.use(protect)

// GET ALL TASKS
router.get('/', async (req, res) => {
  try {
    const tasks = await Task.find({
      user: req.user._id,
    }).sort({ createdAt: -1 })

    res.status(200).json(tasks)
  } catch (error) {
    console.error('Get tasks error:', error.message)

    res.status(500).json({
      message: 'Unable to retrieve tasks.',
    })
  }
})

// CREATE TASK
router.post('/', async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      priority,
      dueDate,
    } = req.body

    if (!title || !title.trim()) {
      return res.status(400).json({
        message: 'Task title is required.',
      })
    }

    const task = await Task.create({
      user: req.user._id,
      title: title.trim(),
      description,
      category,
      priority,
      dueDate: dueDate || null,
    })

    res.status(201).json(task)
  } catch (error) {
    console.error('Create task error:', error.message)

    res.status(500).json({
      message: 'Unable to create task.',
    })
  }
})

// UPDATE TASK
router.put('/:id', async (req, res) => {
  try {
    const task = await Task.findOne({
      _id: req.params.id,
      user: req.user._id,
    })

    if (!task) {
      return res.status(404).json({
        message: 'Task not found.',
      })
    }

    const allowedFields = [
      'title',
      'description',
      'category',
      'priority',
      'dueDate',
      'completed',
    ]

    const deadlineChanged =
      req.body.dueDate !== undefined &&
      new Date(req.body.dueDate).getTime() !==
        (task.dueDate ? new Date(task.dueDate).getTime() : null)

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        task[field] = req.body[field]
      }
    })

    // Reset reminders when the deadline changes
    if (deadlineChanged) {
      task.reminder24SentAt = null
      task.reminder1hSentAt = null
      task.overdueLastSentAt = null
    }

    // Stop overdue tracking when task is completed
    if (req.body.completed === true) {
      task.overdueLastSentAt = null
    }

    await task.save()

    res.status(200).json(task)
  } catch (error) {
    console.error('Update task error:', error.message)

    res.status(500).json({
      message: 'Unable to update task.',
    })
  }
})

// DELETE TASK
router.delete('/:id', async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    })

    if (!task) {
      return res.status(404).json({
        message: 'Task not found.',
      })
    }

    res.status(200).json({
      message: 'Task deleted successfully.',
    })
  } catch (error) {
    console.error('Delete task error:', error.message)

    res.status(500).json({
      message: 'Unable to delete task.',
    })
  }
})

module.exports = router
