
const express = require('express')
const jwt = require('jsonwebtoken')
const crypto = require('crypto')

const User = require('../models/User')
const sendEmail = require('../config/email')

const router = express.Router()

// Generate JWT token
const generateToken = (userId) => {
  return jwt.sign(
    { id: userId },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  )
}

// REGISTER
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body

    if (!name || !email || !password) {
      return res.status(400).json({
        message: 'Please provide name, email and password.',
      })
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: 'Password must be at least 6 characters long.',
      })
    }

    const existingUser = await User.findOne({
      email: email.toLowerCase().trim(),
    })

    if (existingUser) {
      return res.status(409).json({
        message: 'An account with this email already exists.',
      })
    }

    const user = await User.create({
      name,
      email,
      password,
    })

    const token = generateToken(user._id)

    res.status(201).json({
      message: 'Account created successfully!',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    })
  } catch (error) {
    console.error('Registration error:', error)

    res.status(500).json({
      message: 'Something went wrong during registration.',
    })
  }
})

// LOGIN
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({
        message: 'Please provide email and password.',
      })
    }

    const user = await User.findOne({
      email: email.toLowerCase().trim(),
    })

    if (!user) {
      return res.status(401).json({
        message: 'Invalid email or password.',
      })
    }

    const isMatch = await user.comparePassword(password)

    if (!isMatch) {
      return res.status(401).json({
        message: 'Invalid email or password.',
      })
    }

    const token = generateToken(user._id)

    res.status(200).json({
      message: 'Login successful!',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    })
  } catch (error) {
    console.error('Login error:', error)

    res.status(500).json({
      message: 'Something went wrong during login.',
    })
  }
})

// FORGOT PASSWORD
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body

    if (!email) {
      return res.status(400).json({
        message: 'Please provide your email address.',
      })
    }

    const user = await User.findOne({
      email: email.toLowerCase().trim(),
    })

    // Use a generic response so people cannot discover registered emails.
    const successMessage =
      'If an account exists with that email, a password reset link has been sent.'

    if (!user) {
      return res.status(200).json({
        message: successMessage,
      })
    }

    // Generate a random, one-time token
    const resetToken = crypto.randomBytes(32).toString('hex')

    // Store only its SHA-256 hash in MongoDB
    user.resetPasswordToken = crypto
      .createHash('sha256')
      .update(resetToken)
      .digest('hex')

    // Token expires in 15 minutes
    user.resetPasswordExpires = Date.now() + 15 * 60 * 1000

    await user.save()

    const resetURL =
      `${process.env.FRONTEND_URL}/reset-password/${resetToken}`

    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 30px auto; padding: 30px; color: #2F2E2A; background: #FAF7F0; border-radius: 14px;">
        <h1 style="color: #4A6B4F;">PingList</h1>

        <h2>Reset your password</h2>

        <p>We received a request to reset the password associated with your PingList account.</p>

        <p>Click the button below to choose a new password.</p>

        <a
          href="${resetURL}"
          style="display: inline-block; padding: 13px 22px; background: #4A6B4F; color: white; text-decoration: none; border-radius: 8px;"
        >
          Reset Password
        </a>

        <p style="margin-top: 25px;">This link expires in 15 minutes and can only be used once.</p>

        <p>If you did not request this, you can safely ignore this email.</p>

        <p style="color: #6B665C;">The PingList Team</p>
      </div>
    `

    await sendEmail(
      user.email,
      'Reset your PingList password',
      html
    )

    res.status(200).json({
      message: successMessage,
    })
  } catch (error) {
    console.error('Forgot password error:', error)

    res.status(500).json({
      message: 'Unable to send the reset email. Please try again later.',
    })
  }
})

// RESET PASSWORD
router.post('/reset-password/:token', async (req, res) => {
  try {
    const { token } = req.params
    const { password } = req.body

    if (!password || password.length < 6) {
      return res.status(400).json({
        message: 'Password must be at least 6 characters long.',
      })
    }

    // Hash the token received from the reset link
    const hashedToken = crypto
      .createHash('sha256')
      .update(token)
      .digest('hex')

    // Find the user with a valid, unexpired reset token
    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: Date.now() },
    })

    if (!user) {
      return res.status(400).json({
        message: 'This password reset link is invalid or has expired.',
      })
    }

    // Update password
    user.password = password

    // Invalidate the reset token so it cannot be reused
    user.resetPasswordToken = null
    user.resetPasswordExpires = null

    await user.save()

    res.status(200).json({
      message: 'Password reset successfully. You can now log in.',
    })
  } catch (error) {
    console.error('Reset password error:', error)

    res.status(500).json({
      message: 'Something went wrong while resetting your password.',
    })
  }
})

module.exports = router
