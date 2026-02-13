const express = require('express');
const { authenticateToken } = require('../auth');
const { getQuizzes, setQuizzes } = require('../db');

const router = express.Router();

// Get all quizzes (students can see; teachers see theirs)
router.get('/', authenticateToken, (req, res) => {
  const quizzes = getQuizzes();
  
  if (req.user.role === 'student') {
    // Students see all quizzes
    return res.json(quizzes);
  } else if (req.user.role === 'teacher') {
    // Teachers see only their quizzes
    const teacherQuizzes = quizzes.filter(q => q.teacherId === req.user.userId);
    return res.json(teacherQuizzes);
  }
});

// Create quiz (teachers only)
router.post('/', authenticateToken, (req, res) => {
  if (req.user.role !== 'teacher') {
    return res.status(403).json({ error: 'Only teachers can create quizzes' });
  }

  const { title, description, questions } = req.body;
  if (!title || !questions || !Array.isArray(questions)) {
    return res.status(400).json({ error: 'Title and questions array required' });
  }

  const quiz = {
    id: Date.now().toString(),
    title,
    description,
    questions,
    teacherId: req.user.userId,
    createdAt: new Date().toISOString(),
  };

  const quizzes = getQuizzes();
  quizzes.push(quiz);
  setQuizzes(quizzes);

  res.status(201).json({ message: 'Quiz created', quiz });
});

// Get single quiz
router.get('/:id', authenticateToken, (req, res) => {
  const quizzes = getQuizzes();
  const quiz = quizzes.find(q => q.id === req.params.id);

  if (!quiz) {
    return res.status(404).json({ error: 'Quiz not found' });
  }

  res.json(quiz);
});

// Update quiz (teachers only)
router.put('/:id', authenticateToken, (req, res) => {
  if (req.user.role !== 'teacher') {
    return res.status(403).json({ error: 'Only teachers can update quizzes' });
  }

  const quizzes = getQuizzes();
  const quiz = quizzes.find(q => q.id === req.params.id);

  if (!quiz) {
    return res.status(404).json({ error: 'Quiz not found' });
  }

  if (quiz.teacherId !== req.user.userId) {
    return res.status(403).json({ error: 'You can only edit your own quizzes' });
  }

  const { title, description, questions } = req.body;
  if (title) quiz.title = title;
  if (description) quiz.description = description;
  if (questions) quiz.questions = questions;

  setQuizzes(quizzes);
  res.json({ message: 'Quiz updated', quiz });
});

// Delete quiz (teachers only)
router.delete('/:id', authenticateToken, (req, res) => {
  if (req.user.role !== 'teacher') {
    return res.status(403).json({ error: 'Only teachers can delete quizzes' });
  }

  let quizzes = getQuizzes();
  const quiz = quizzes.find(q => q.id === req.params.id);

  if (!quiz) {
    return res.status(404).json({ error: 'Quiz not found' });
  }

  if (quiz.teacherId !== req.user.userId) {
    return res.status(403).json({ error: 'You can only delete your own quizzes' });
  }

  quizzes = quizzes.filter(q => q.id !== req.params.id);
  setQuizzes(quizzes);
  res.json({ message: 'Quiz deleted' });
});

module.exports = router;
