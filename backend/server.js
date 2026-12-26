
const express = require('express')
const cors = require('cors')
require('dotenv').config()

const connectDB = require('./config/db')
const authRoutes = require('./routes/authRoutes')
const userRoutes = require('./routes/userRoutes')
const taskRoutes = require('./routes/taskRoutes')
const noteRoutes = require('./routes/noteRoutes')
const checklistRoutes = require('./routes/checklistRoutes')
const routineRoutes = require('./routes/routineRoutes')
const habitRoutes = require('./routes/habitRoutes')
const focusRoutes = require('./routes/focusRoutes')

const app = express()

// Middleware
app.use(cors())
app.use(express.json())

// Test route
app.get('/', (req, res) => {
  res.send('Welcome to PingList API!')
})

// API routes
app.use('/api/auth', authRoutes)
app.use('/api/users', userRoutes)
app.use('/api/tasks', taskRoutes)
app.use('/api/notes', noteRoutes)
app.use('/api/checklist', checklistRoutes)
app.use('/api/routines', routineRoutes)
app.use('/api/habits', habitRoutes)
// Start server
const PORT = process.env.PORT || 5000

const startServer = async () => {
  try {
    await connectDB()

    app.listen(PORT, () => {
      console.log(`PingList server is running on port ${PORT}`)
    })
  } catch (error) {
    console.error('Failed to start PingList server:', error.message)
    process.exit(1)
  }
}

startServer()
