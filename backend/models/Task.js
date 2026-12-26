
const mongoose = require('mongoose')

const taskSchema = new mongoose.Schema(
  {
    // The user who owns this task
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      default: '',
      trim: true,
    },

    category: {
      type: String,
      default: 'Personal',
      trim: true,
    },

    priority: {
      type: String,
      enum: ['Low', 'Medium', 'High'],
      default: 'Medium',
    },

    dueDate: {
      type: Date,
      default: null,
    },

    completed: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
)

// Keep each user's tasks easy to retrieve
taskSchema.index({ user: 1, createdAt: -1 })

const Task = mongoose.model('Task', taskSchema)

module.exports = Task
