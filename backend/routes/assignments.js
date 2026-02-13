const express = require('express');
const { authenticateToken } = require('../auth');
const { getAssignments, setAssignments } = require('../db');

const router = express.Router();

// Get all assignments (students can see; teachers see theirs)
router.get('/', authenticateToken, (req, res) => {
  const assignments = getAssignments();
  
  if (req.user.role === 'student') {
    // Students see all assignments
    return res.json(assignments);
  } else if (req.user.role === 'teacher') {
    // Teachers see only their assignments
    const teacherAssignments = assignments.filter(a => a.teacherId === req.user.userId);
    return res.json(teacherAssignments);
  }
});

// Create assignment (teachers only)
router.post('/', authenticateToken, (req, res) => {
  if (req.user.role !== 'teacher') {
    return res.status(403).json({ error: 'Only teachers can create assignments' });
  }

  const { title, description, dueDate } = req.body;
  if (!title || !description) {
    return res.status(400).json({ error: 'Title and description required' });
  }

  const assignment = {
    id: Date.now().toString(),
    title,
    description,
    dueDate,
    teacherId: req.user.userId,
    createdAt: new Date().toISOString(),
  };

  const assignments = getAssignments();
  assignments.push(assignment);
  setAssignments(assignments);

  res.status(201).json({ message: 'Assignment created', assignment });
});

// Get single assignment
router.get('/:id', authenticateToken, (req, res) => {
  const assignments = getAssignments();
  const assignment = assignments.find(a => a.id === req.params.id);

  if (!assignment) {
    return res.status(404).json({ error: 'Assignment not found' });
  }

  res.json(assignment);
});

// Update assignment (teachers only)
router.put('/:id', authenticateToken, (req, res) => {
  if (req.user.role !== 'teacher') {
    return res.status(403).json({ error: 'Only teachers can update assignments' });
  }

  const assignments = getAssignments();
  const assignment = assignments.find(a => a.id === req.params.id);

  if (!assignment) {
    return res.status(404).json({ error: 'Assignment not found' });
  }

  if (assignment.teacherId !== req.user.userId) {
    return res.status(403).json({ error: 'You can only edit your own assignments' });
  }

  const { title, description, dueDate } = req.body;
  if (title) assignment.title = title;
  if (description) assignment.description = description;
  if (dueDate) assignment.dueDate = dueDate;

  setAssignments(assignments);
  res.json({ message: 'Assignment updated', assignment });
});

// Delete assignment (teachers only)
router.delete('/:id', authenticateToken, (req, res) => {
  if (req.user.role !== 'teacher') {
    return res.status(403).json({ error: 'Only teachers can delete assignments' });
  }

  let assignments = getAssignments();
  const assignment = assignments.find(a => a.id === req.params.id);

  if (!assignment) {
    return res.status(404).json({ error: 'Assignment not found' });
  }

  if (assignment.teacherId !== req.user.userId) {
    return res.status(403).json({ error: 'You can only delete your own assignments' });
  }

  assignments = assignments.filter(a => a.id !== req.params.id);
  setAssignments(assignments);
  res.json({ message: 'Assignment deleted' });
});

module.exports = router;
