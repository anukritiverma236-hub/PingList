
const express = require('express');
const router = express.Router();

const Note = require('../models/Note');
const authMiddleware = require('../middleware/authMiddleware');

// GET all notes belonging to the logged-in user
router.get('/', authMiddleware, async (req, res) => {
  try {
    const notes = await Note.find({ user: req.user.id })
      .sort({ isPinned: -1, updatedAt: -1 });

    res.status(200).json(notes);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch notes.' });
  }
});

// CREATE a note
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { title, content, color } = req.body;

    const note = await Note.create({
      user: req.user.id,
      title,
      content,
      color,
    });

    res.status(201).json(note);
  } catch (error) {
    res.status(500).json({ message: 'Failed to create note.' });
  }
});

// UPDATE a note
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const { title, content, color, isPinned } = req.body;

    const note = await Note.findOne({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!note) {
      return res.status(404).json({ message: 'Note not found.' });
    }

    if (title !== undefined) note.title = title;
    if (content !== undefined) note.content = content;
    if (color !== undefined) note.color = color;
    if (isPinned !== undefined) note.isPinned = isPinned;

    await note.save();

    res.status(200).json(note);
  } catch (error) {
    res.status(500).json({ message: 'Failed to update note.' });
  }
});

// DELETE a note
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const note = await Note.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!note) {
      return res.status(404).json({ message: 'Note not found.' });
    }

    res.status(200).json({ message: 'Note deleted successfully.' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete note.' });
  }
});

module.exports = router;