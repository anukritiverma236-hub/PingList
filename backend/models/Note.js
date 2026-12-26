
const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    title: {
      type: String,
      trim: true,
      default: '',
      maxlength: 100,
    },

    content: {
      type: String,
      trim: true,
      default: '',
      maxlength: 5000,
    },

    color: {
      type: String,
      enum: ['cream', 'blue', 'pink', 'lavender', 'green', 'yellow'],
      default: 'cream',
    },

    isPinned: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Note', noteSchema);
