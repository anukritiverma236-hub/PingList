
const express = require('express')
const cors = require('cors')
require('dotenv').config()

const connectDB = require('./config/db')
const authRoutes = require('./routes/authRoutes')
const userRoutes = require('./routes/userRoutes')
const taskRoutes = require('./routes/taskRoutes')

const app = express()

// Middleware
app.use(cors())
app.use(express.json())

// Test route
app.get('/', (req, res) => {
  res.send('Welcome to PingList API!')
})

// Authentication routes
app.use('/api/auth', authRoutes)

// User account routes
app.use('/api/users', userRoutes)

// Task routes
app.use('/api/tasks', taskRoutes)

// Start server after database connects
const PORT = process.env.PORT || 5000

const startServer = async () => {
  await connectDB()

  app.listen(PORT, () => {
    console.log(`PingList server is running on port ${PORT}`)
  })
}

startServer()
