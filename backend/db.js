const fs = require('fs');
const path = require('path');

const dbDir = path.join(__dirname, 'data');
const usersFile = path.join(dbDir, 'users.json');
const assignmentsFile = path.join(dbDir, 'assignments.json');
const quizzesFile = path.join(dbDir, 'quizzes.json');
const eventsFile = path.join(dbDir, 'events.json'); // New path for events

// Ensure data directory exists
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

// Initialize files if they don't exist
const initDb = () => {
  if (!fs.existsSync(usersFile)) {
    fs.writeFileSync(usersFile, JSON.stringify([], null, 2));
  }
  if (!fs.existsSync(assignmentsFile)) {
    fs.writeFileSync(assignmentsFile, JSON.stringify([], null, 2));
  }
  if (!fs.existsSync(quizzesFile)) {
    fs.writeFileSync(quizzesFile, JSON.stringify([], null, 2));
  }
  if (!fs.existsSync(eventsFile)) { // Initialize events.json
    fs.writeFileSync(eventsFile, JSON.stringify([], null, 2));
  }
};

const readFile = (filePath) => {
  try {
    const data = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    console.error(`Error reading ${filePath}:`, err.message);
    return [];
  }
};

const writeFile = (filePath, data) => {
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
  } catch (err) {
    console.error(`Error writing to ${filePath}:`, err.message);
  }
};

module.exports = {
  initDb,
  getUsers: () => readFile(usersFile),
  setUsers: (data) => writeFile(usersFile, data),
  getAssignments: () => readFile(assignmentsFile),
  setAssignments: (data) => writeFile(assignmentsFile, data),
  getQuizzes: () => readFile(quizzesFile),
  setQuizzes: (data) => writeFile(quizzesFile, data),
  getEvents: () => readFile(eventsFile), // New function to get events
  setEvents: (data) => writeFile(eventsFile, data), // New function to set events
};
