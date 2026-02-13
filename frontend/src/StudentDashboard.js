import React, { useState, useEffect } from 'react';
import { useDarkMode } from './DarkModeContext';

function StudentDashboard({ user, token, onLogout }) {
  const [assignments, setAssignments] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { darkMode, toggleDarkMode } = useDarkMode();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const headers = { Authorization: `Bearer ${token}` };

      const [assignmentRes, quizRes] = await Promise.all([
        fetch('http://localhost:3001/api/assignments', { headers }),
        fetch('http://localhost:3001/api/quizzes', { headers }),
      ]);

      if (!assignmentRes.ok || !quizRes.ok) {
        throw new Error('Failed to fetch data');
      }

      const assignmentData = await assignmentRes.json();
      const quizData = await quizRes.json();

      setAssignments(assignmentData);
      setQuizzes(quizData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <p>Loading...</p>;

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Student Dashboard</h1>
        <div>
          <button className="dark-mode-toggle" onClick={toggleDarkMode} title="Toggle dark mode">
            {darkMode ? '☀️' : '🌙'}
          </button>
          <span>Welcome, {user.username}</span>
          <button className="logout-btn" onClick={onLogout}>Logout</button>
        </div>
      </div>

      {error && <p className="error">{error}</p>}

      <section>
        <h2>Assignments</h2>
        {assignments.length === 0 ? (
          <p>No assignments available.</p>
        ) : (
          <ul>
            {assignments.map((a) => (
              <li key={a.id}>
                <h3>{a.title}</h3>
                <p>{a.description}</p>
                {a.dueDate && <p>Due: {new Date(a.dueDate).toLocaleDateString()}</p>}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2>Quizzes</h2>
        {quizzes.length === 0 ? (
          <p>No quizzes available.</p>
        ) : (
          <ul>
            {quizzes.map((q) => (
              <li key={q.id}>
                <h3>{q.title}</h3>
                <p>{q.description}</p>
                <p>{q.questions.length} questions</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

export default StudentDashboard;
