
const express = require('express')
const router = express.Router()

const Routine = require('../models/Routine')
const authMiddleware = require('../middleware/authMiddleware')

// GET all routines belonging to the logged-in user
router.get('/', authMiddleware, async (req, res) => {
  try {
    const routines = await Routine.find({ user: req.user.id })
      .sort({ createdAt: -1 })

    res.status(200).json(routines)
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch routines.' })
  }
})

// CREATE a new routine
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { title, frequency, daysOfWeek } = req.body

    if (!title || !title.trim()) {
      return res.status(400).json({ message: 'Routine title is required.' })
    }

    if (!['daily', 'weekly'].includes(frequency)) {
      return res.status(400).json({ message: 'Invalid frequency.' })
    }

    if (
      frequency === 'weekly' &&
      (!Array.isArray(daysOfWeek) ||
        daysOfWeek.length === 0 ||
        !daysOfWeek.every(day =>
          Number.isInteger(day) && day >= 0 && day <= 6
        ))
    ) {
      return res.status(400).json({ message: 'Select valid weekdays.' })
    }

    const routine = await Routine.create({
      user: req.user.id,
      title: title.trim(),
      frequency,
      daysOfWeek: frequency === 'weekly' ? daysOfWeek : [],
    })

    res.status(201).json(routine)
  } catch (error) {
    res.status(500).json({ message: 'Failed to create routine.' })
  }
})

// UPDATE a routine
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const { title, frequency, daysOfWeek } = req.body

    const routine = await Routine.findOne({
      _id: req.params.id,
      user: req.user.id,
    })

    if (!routine) {
      return res.status(404).json({ message: 'Routine not found.' })
    }

    if (title !== undefined) {
      if (typeof title !== 'string' || !title.trim()) {
        return res.status(400).json({ message: 'Routine title is required.' })
      }
      routine.title = title.trim()
    }

    if (frequency !== undefined) {
      if (!['daily', 'weekly'].includes(frequency)) {
        return res.status(400).json({ message: 'Invalid frequency.' })
      }
      routine.frequency = frequency
    }

    if (daysOfWeek !== undefined) {
      if (
        !Array.isArray(daysOfWeek) ||
        !daysOfWeek.every(day =>
          Number.isInteger(day) && day >= 0 && day <= 6
        )
      ) {
        return res.status(400).json({ message: 'Invalid weekdays.' })
      }
      routine.daysOfWeek = daysOfWeek
    }

    if (routine.frequency === 'daily') {
      routine.daysOfWeek = []
    } else if (routine.daysOfWeek.length === 0) {
      return res.status(400).json({ message: 'Select at least one weekday.' })
    }

    await routine.save()
    res.status(200).json(routine)
  } catch (error) {
    res.status(500).json({ message: 'Failed to update routine.' })
  }
})

// TOGGLE routine completion for a date
router.patch('/:id/complete', authMiddleware, async (req, res) => {
  try {
    const { date } = req.body

    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return res.status(400).json({ message: 'A valid date is required.' })
    }

    const routine = await Routine.findOne({
      _id: req.params.id,
      user: req.user.id,
    })

    if (!routine) {
      return res.status(404).json({ message: 'Routine not found.' })
    }

    if (routine.completedDates.includes(date)) {
      routine.completedDates = routine.completedDates.filter(
        completedDate => completedDate !== date
      )
    } else {
      routine.completedDates.push(date)
    }

    await routine.save()
    res.status(200).json(routine)
  } catch (error) {
    res.status(500).json({ message: 'Failed to update routine progress.' })
  }
})

// DELETE a routine
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const routine = await Routine.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id,
    })

    if (!routine) {
      return res.status(404).json({ message: 'Routine not found.' })
    }

    res.status(200).json({ message: 'Routine deleted successfully.' })
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete routine.' })
  }
})

module.exports = router
