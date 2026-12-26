
const express = require('express')
const router = express.Router()

const Checklist = require('../models/Checklist')
const authMiddleware = require('../middleware/authMiddleware')

// GET all checklist items
router.get('/', authMiddleware, async (req, res) => {
  try {
    const items = await Checklist.find({ user: req.user.id })
      .sort({ createdAt: -1 })

    res.status(200).json(items)
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch checklist.' })
  }
})

// CREATE checklist item
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { title } = req.body

    if (!title || !title.trim()) {
      return res.status(400).json({ message: 'Please enter an item.' })
    }

    const item = await Checklist.create({
      user: req.user.id,
      title: title.trim(),
    })

    res.status(201).json(item)
  } catch (error) {
    res.status(500).json({ message: 'Failed to create checklist item.' })
  }
})

// UPDATE checklist item
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const { title, completed } = req.body

    const item = await Checklist.findOne({
      _id: req.params.id,
      user: req.user.id,
    })

    if (!item) {
      return res.status(404).json({ message: 'Checklist item not found.' })
    }

    if (title !== undefined) item.title = title.trim()
    if (completed !== undefined) item.completed = completed

    await item.save()

    res.status(200).json(item)
  } catch (error) {
    res.status(500).json({ message: 'Failed to update checklist item.' })
  }
})

// DELETE checklist item
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const item = await Checklist.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id,
    })

    if (!item) {
      return res.status(404).json({ message: 'Checklist item not found.' })
    }

    res.status(200).json({ message: 'Checklist item deleted successfully.' })
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete checklist item.' })
  }
})

module.exports = router
