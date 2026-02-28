const express = require('express');
const cors = require('cors');
const { initDb } = require('./db');
const authRoutes = require('./routes/auth');
const assignmentRoutes = require('./routes/assignments');
const quizRoutes = require('./routes/quizzes');
const eventsRoutes = require('./routes/events'); // Import the events router

const app = express();
const port = 3001;

// Initialize database
initDb();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/assignments', assignmentRoutes);
app.use('/api/quizzes', quizRoutes);
app.use('/api/events', eventsRoutes); // Mount the events router

// Health check
app.get('/', (req, res) => {
  res.json({ message: 'EdWeb Backend API running' });
});

app.listen(port, () => {
  console.log(`Backend server listening at http://localhost:${port}`);
});
