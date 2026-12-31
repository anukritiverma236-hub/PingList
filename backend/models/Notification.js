
const mongoose = require('mongoose')

const notificationSchema = new mongoose.Schema(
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
    },

    message: {
      type: String,
      required: true,
      trim: true,
    },

    type: {
      type: String,
      enum: [
        'task',
        'routine',
        'habit',
        'journal',
        'focus',
        'general',
      ],
      default: 'general',
    },

    link: {
      type: String,
      default: '',
    },

    read: {
      type: Boolean,
      default: false,
    },

    scheduledFor: {
      type: Date,
      default: null,
    },

    sentAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
)

notificationSchema.index({ user: 1, createdAt: -1 })

const Notification = mongoose.model(
  'Notification',
  notificationSchema
)

module.exports = Notification
