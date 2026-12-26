
const express = require('express')
const Task = require('../models/Task')
const protect = require('../middleware/authMiddleware')

const router = express.Router()

// All task routes require login
router.use(protect)

// GET ALL TASKS BELONGING TO THE LOGGED-IN USER
router.get('/', async (req, res) => {
  try {
    const tasks = await Task.find({
      user: req.user._id,
    }).sort({ createdAt: -1 })

    res.status(200).json(tasks)
  } catch (error) {
    res.status(500).json({
      message: 'Unable to retrieve tasks.',
    })
  }
})

// CREATE A NEW TASK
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
    res.status(500).json({
      message: 'Unable to create task.',
    })
  }
})

// UPDATE A TASK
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

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        task[field] = req.body[field]
      }
    })

    await task.save()

    res.status(200).json(task)
  } catch (error) {
    res.status(500).json({
      message: 'Unable to update task.',
    })
  }
})

// DELETE A TASK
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
    res.status(500).json({
      message: 'Unable to delete task.',
    })
  }
})

module.exports = router
