const express = require('express');
const Note = require('../models/Note');
const appEvents = require('../events/appEvents');
const { verifyToken } = require('../middleware/auth');

const router = express.Router();

// all notes routes need a valid token
router.use(verifyToken);

// GET /api/notes - get all notes of the logged in user
router.get('/', async (req, res) => {
  try {
    const notes = await Note.find({ owner: req.user.id });
    res.json(notes);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// GET /api/notes/:id - get one note
router.get('/:id', async (req, res) => {
  try {
    const note = await Note.findOne({ _id: req.params.id, owner: req.user.id });
    if (!note) {
      return res.status(404).json({ message: 'Note not found' });
    }
    res.json(note);
  } catch (err) {
    res.status(400).json({ message: 'Invalid note id' });
  }
});

// POST /api/notes - create a note
router.post('/', async (req, res) => {
  try {
    const { title, content } = req.body;

    if (!title || !content) {
      return res.status(400).json({ message: 'Title and content are required' });
    }

    const note = await Note.create({ title, content, owner: req.user.id });

    appEvents.emit('noteCreated', note);

    res.status(201).json(note);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// PUT /api/notes/:id - update a note
router.put('/:id', async (req, res) => {
  try {
    const { title, content } = req.body;

    const note = await Note.findOneAndUpdate(
      { _id: req.params.id, owner: req.user.id }, // user can update only his own note
      { title, content },
      { new: true }
    );

    if (!note) {
      return res.status(404).json({ message: 'Note not found' });
    }
    res.json(note);
  } catch (err) {
    res.status(400).json({ message: 'Invalid note id' });
  }
});

// DELETE /api/notes/:id - delete a note
router.delete('/:id', async (req, res) => {
  try {
    const note = await Note.findOneAndDelete({ _id: req.params.id, owner: req.user.id });

    if (!note) {
      return res.status(404).json({ message: 'Note not found' });
    }

    appEvents.emit('noteDeleted', note._id);

    res.json({ message: 'Note deleted' });
  } catch (err) {
    res.status(400).json({ message: 'Invalid note id' });
  }
});

module.exports = router;
