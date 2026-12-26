
const mongoose = require('mongoose')

const routineSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },

    frequency: {
      type: String,
      enum: ['daily', 'weekly'],
      required: true,
    },

    daysOfWeek: {
      type: [Number],
      default: [],
      validate: {
        validator: days => days.every(day =>
          Number.isInteger(day) && day >= 0 && day <= 6
        ),
        message: 'Days must be between 0 and 6.',
      },
    },

    completedDates: {
      type: [String],
      default: [],
    },
  },
  { timestamps: true }
)

module.exports = mongoose.model('Routine', routineSchema)
