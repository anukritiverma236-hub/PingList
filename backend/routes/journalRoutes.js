const express = require('express')
const Journal = require('../models/Journal')
const authMiddleware = require('../middleware/authMiddleware')

const router = express.Router()

router.use(authMiddleware)

// Get all journal entries for the logged-in user
router.get('/', async (req, res) => {
  try {
    const entries = await Journal.find({
      user: req.user._id,
    }).sort({ date: -1 })

    res.json(entries)
  } catch (error) {
    res.status(500).json({ message: 'Could not fetch journal entries.' })
  }
})

// Get a journal entry for a particular date
router.get('/:date', async (req, res) => {
  try {
    const { date } = req.params

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return res.status(400).json({ message: 'Invalid journal date.' })
    }

    const entry = await Journal.findOne({
      user: req.user._id,
      date,
    })

    res.json(entry)
  } catch (error) {
    res.status(500).json({ message: 'Could not fetch this journal entry.' })
  }
})

// Create or update a journal entry
router.put('/:date', async (req, res) => {
  try {
    const { date } = req.params
    const { answers } = req.body

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return res.status(400).json({ message: 'Invalid journal date.' })
    }

    if (
      !Array.isArray(answers) ||
      answers.length !== 10 ||
      answers.some(answer => typeof answer !== 'string')
    ) {
      return res.status(400).json({
        message: 'Please provide answers to all 10 journal questions.',
      })
    }

    const cleanedAnswers = answers.map(answer => answer.trim())

    const completed = cleanedAnswers.every(answer => answer.length > 0)

    const entry = await Journal.findOneAndUpdate(
      {
        user: req.user._id,
        date,
      },
      {
        $set: {
          answers: cleanedAnswers,
          completed,
        },
        $setOnInsert: {
          user: req.user._id,
          date,
        },
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    )

    res.json({
      message: completed ? 'Journal completed!' : 'Journal saved!',
      entry,
    })
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: 'This journal entry was updated elsewhere. Please refresh.',
      })
    }

    res.status(500).json({ message: 'Could not save your journal.' })
  }
})

// Delete a journal entry
router.delete('/:date', async (req, res) => {
  try {
    const entry = await Journal.findOneAndDelete({
      user: req.user._id,
      date: req.params.date,
    })

    if (!entry) {
      return res.status(404).json({ message: 'Journal entry not found.' })
    }

    res.json({ message: 'Journal entry deleted.' })
  } catch (error) {
    res.status(500).json({ message: 'Could not delete journal entry.' })
  }
})

module.exports = router