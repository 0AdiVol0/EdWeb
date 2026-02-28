const express = require('express');
const { authenticateToken } = require('../auth');
const { getEvents, setEvents, getUsers } = require('../db');

const router = express.Router();

// GET all events
router.get('/', authenticateToken, (req, res) => {
  const events = getEvents();
  // Optionally, filter events based on user's role or specific teachers if needed
  // For now, return all events.
  res.json(events);
});

// POST create a new event
router.post('/', authenticateToken, (req, res) => {
  const { title, start, end } = req.body;
  const teacherId = req.user.userId; // Get teacher ID from authenticated token

  if (!title || !start || !end) {
    return res.status(400).json({ error: 'Event title, start, and end times are required' });
  }

  if (req.user.role !== 'teacher') {
    return res.status(403).json({ error: 'Only teachers can create events' });
  }

  const events = getEvents();
  const newEvent = {
    id: Date.now().toString(), // Simple unique ID
    title,
    start,
    end,
    teacherId, // Associate event with the teacher who created it
  };

  events.push(newEvent);
  setEvents(events);

  res.status(201).json(newEvent);
});

// DELETE an event by ID
router.delete('/:id', authenticateToken, (req, res) => {
  const { id } = req.params;
  
  if (req.user.role !== 'teacher') {
    return res.status(403).json({ error: 'Only teachers can delete events' });
  }

  const events = getEvents();
  const eventIndex = events.findIndex(event => event.id === id);

  if (eventIndex === -1) {
    return res.status(404).json({ error: 'Event not found' });
  }

  // Remove the event from the array
  const deletedEvent = events.splice(eventIndex, 1)[0];
  setEvents(events);

  res.json({ message: 'Event deleted successfully', event: deletedEvent });
});

module.exports = router;

