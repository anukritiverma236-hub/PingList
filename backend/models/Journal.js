const mongoose = require('mongoose')

const journalSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    date: {
      type: String,
      required: true,
    },
    answers: {
      type: [String],
      default: () => Array(10).fill(''),
      validate: {
        validator: answers => answers.length === 10,
        message: 'A journal must contain exactly 10 answers.',
      },
    },
    completed: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
)

journalSchema.index({ user: 1, date: 1 }, { unique: true })

module.exports = mongoose.model('Journal', journalSchema)