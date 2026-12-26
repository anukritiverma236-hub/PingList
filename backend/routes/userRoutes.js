
const express = require('express')
const User = require('../models/User')
const protect = require('../middleware/authMiddleware')

const router = express.Router()

// CHANGE PASSWORD
router.post('/change-password', protect, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        message: 'Please provide your current and new passwords.',
      })
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        message: 'New password must be at least 6 characters long.',
      })
    }

    if (currentPassword === newPassword) {
      return res.status(400).json({
        message: 'Your new password must be different from your current password.',
      })
    }

    // Find the authenticated user
    const user = await User.findById(req.user._id)

    if (!user) {
      return res.status(404).json({
        message: 'User account not found.',
      })
    }

    // Verify current password
    const isMatch = await user.comparePassword(currentPassword)

    if (!isMatch) {
      return res.status(401).json({
        message: 'Your current password is incorrect.',
      })
    }

    // Save new password (automatically hashed by User model)
    user.password = newPassword
    await user.save()

    res.status(200).json({
      message: 'Your password has been changed successfully.',
    })
  } catch (error) {
    console.error('Change password error:', error)

    res.status(500).json({
      message: 'Unable to change your password. Please try again.',
    })
  }
})

module.exports = router
