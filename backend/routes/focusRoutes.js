
const express = require('express')
const router = express.Router()

const FocusSession = require('../models/FocusSession')
const authMiddleware = require('../middleware/authMiddleware')

// GET focus session history
router.get('/', authMiddleware, async (req, res) => {
  try {
    const sessions = await FocusSession.find({
      user: req.user._id,
    })
      .populate('task', 'title')
      .sort({ createdAt: -1 })

    res.status(200).json(sessions)
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch focus sessions.' })
  }
})

// CREATE a focus session
router.post('/', authMiddleware, async (req, res) => {
  try {
    const {
      task,
      duration,
      completedDuration,
      type,
      completed,
      startedAt,
      endedAt,
    } = req.body

    if (
      !Number.isFinite(duration) ||
      duration < 1 ||
      duration > 180
    ) {
      return res.status(400).json({ message: 'Invalid session duration.' })
    }

    if (
      !Number.isFinite(completedDuration) ||
      completedDuration < 0 ||
      completedDuration > duration
    ) {
      return res.status(400).json({ message: 'Invalid completed duration.' })
    }

    if (!['focus', 'short-break', 'long-break'].includes(type)) {
      return res.status(400).json({ message: 'Invalid session type.' })
    }

    if (!startedAt || Number.isNaN(Date.parse(startedAt))) {
      return res.status(400).json({ message: 'A valid start time is required.' })
    }

    if (endedAt && Number.isNaN(Date.parse(endedAt))) {
      return res.status(400).json({ message: 'Invalid end time.' })
    }

    const session = await FocusSession.create({
      user: req.user.id,
      task: task || null,
      duration,
      completedDuration,
      type,
      completed: Boolean(completed),
      startedAt,
      endedAt: endedAt || null,
    })

    const populatedSession = await session.populate('task', 'title')

    res.status(201).json(populatedSession)
  } catch (error) {
    res.status(500).json({ message: 'Failed to save focus session.' })
  }
})

// DELETE a focus session
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const session = await FocusSession.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id,
    })

    if (!session) {
      return res.status(404).json({ message: 'Focus session not found.' })
    }

    res.status(200).json({ message: 'Focus session deleted successfully.' })
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete focus session.' })
  }
})

module.exports = router
