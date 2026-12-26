
const express = require('express')
const router = express.Router()

const Habit = require('../models/Habit')
const authMiddleware = require('../middleware/authMiddleware')

// GET all habits
router.get('/', authMiddleware, async (req, res) => {
  try {
    const habits = await Habit.find({ user: req.user.id })
      .sort({ createdAt: -1 })

    res.status(200).json(habits)
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch habits.' })
  }
})

// CREATE a habit
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { title, description, color } = req.body

    if (!title || !title.trim()) {
      return res.status(400).json({ message: 'Habit title is required.' })
    }

    const habit = await Habit.create({
      user: req.user.id,
      title: title.trim(),
      description: description || '',
      color: color || '#B7CCDB',
    })

    res.status(201).json(habit)
  } catch (error) {
    res.status(500).json({ message: 'Failed to create habit.' })
  }
})

// UPDATE a habit
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const { title, description, color } = req.body

    const habit = await Habit.findOne({
      _id: req.params.id,
      user: req.user.id,
    })

    if (!habit) {
      return res.status(404).json({ message: 'Habit not found.' })
    }

    if (title !== undefined) {
      if (typeof title !== 'string' || !title.trim()) {
        return res.status(400).json({ message: 'Habit title is required.' })
      }
      habit.title = title.trim()
    }

    if (description !== undefined) habit.description = description
    if (color !== undefined) habit.color = color

    await habit.save()

    res.status(200).json(habit)
  } catch (error) {
    res.status(500).json({ message: 'Failed to update habit.' })
  }
})

// TOGGLE daily completion
router.patch('/:id/complete', authMiddleware, async (req, res) => {
  try {
    const { date } = req.body

    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return res.status(400).json({ message: 'A valid date is required.' })
    }

    const habit = await Habit.findOne({
      _id: req.params.id,
      user: req.user.id,
    })

    if (!habit) {
      return res.status(404).json({ message: 'Habit not found.' })
    }

    if (habit.completedDates.includes(date)) {
      habit.completedDates = habit.completedDates.filter(
        completedDate => completedDate !== date
      )
    } else {
      habit.completedDates.push(date)
    }

    await habit.save()

    res.status(200).json(habit)
  } catch (error) {
    res.status(500).json({ message: 'Failed to update habit progress.' })
  }
})

// DELETE a habit
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const habit = await Habit.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id,
    })

    if (!habit) {
      return res.status(404).json({ message: 'Habit not found.' })
    }

    res.status(200).json({ message: 'Habit deleted successfully.' })
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete habit.' })
  }
})

module.exports = router
