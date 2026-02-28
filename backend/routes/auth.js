const express = require('express');
const bcrypt = require('bcryptjs');
const { generateToken } = require('../auth');
const { getUsers, setUsers } = require('../db');

const router = express.Router();
const TEACHER_SECRET_CODE = 'verysecretcode';

// Register
router.post('/register', async (req, res) => {
  const { username, email, password, role, teacherCode } = req.body;

  if (!username || !email || !password || !role) {
    return res.status(400).json({ error: 'Username, email, password, and role required' });
  }

  if (!['student', 'teacher'].includes(role)) {
    return res.status(400).json({ error: 'Role must be "student" or "teacher"' });
  }

  if (role === 'teacher' && teacherCode !== TEACHER_SECRET_CODE) {
    return res.status(403).json({ error: 'Invalid teacher code' });
  }

  const users = getUsers();
  if (users.find(u => u.username === username)) {
    return res.status(400).json({ error: 'User already exists' });
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const newUser = {
    id: Date.now().toString(),
    username,
    email,
    password: hashedPassword,
    role,
    createdAt: new Date().toISOString(),
  };

  users.push(newUser);
  setUsers(users);

  const token = generateToken(newUser.id, newUser.role);
  res.status(201).json({
    message: 'User registered successfully',
    userId: newUser.id,
    username: newUser.username,
    role: newUser.role,
    token,
  });
});

// Login
router.post('/login', async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password required' });
  }

  const users = getUsers();
  const user = users.find(u => u.username === username);

  if (!user) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  const passwordMatch = await bcrypt.compare(password, user.password);
  if (!passwordMatch) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  const token = generateToken(user.id, user.role);
  res.json({
    message: 'Login successful',
    userId: user.id,
    username: user.username,
    role: user.role,
    token,
  });
});

module.exports = router;
