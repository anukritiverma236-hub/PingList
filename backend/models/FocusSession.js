
const mongoose = require('mongoose')

const focusSessionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    task: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Task',
      default: null,
    },

    duration: {
      type: Number,
      required: true,
      min: 1,
    },

    completedDuration: {
      type: Number,
      default: 0,
      min: 0,
    },

    type: {
      type: String,
      enum: ['focus', 'short-break', 'long-break'],
      default: 'focus',
    },

    completed: {
      type: Boolean,
      default: false,
    },

    startedAt: {
      type: Date,
      required: true,
    },

    endedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
)

module.exports = mongoose.model('FocusSession', focusSessionSchema)
