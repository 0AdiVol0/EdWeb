import React, { useState, useEffect } from 'react';
import { useDarkMode } from './DarkModeContext';

function TeacherDashboard({ user, token, onLogout }) {
  const [assignments, setAssignments] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAssignmentForm, setShowAssignmentForm] = useState(false);
  const [showQuizForm, setShowQuizForm] = useState(false);
  const [newAssignment, setNewAssignment] = useState({ title: '', description: '', dueDate: '' });
  const [newQuiz, setNewQuiz] = useState({ title: '', description: '', questions: [] });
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

  const handleCreateAssignment = async (e) => {
    e.preventDefault();
    try {
      const headers = {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      };
      const res = await fetch('http://localhost:3001/api/assignments', {
        method: 'POST',
        headers,
        body: JSON.stringify(newAssignment),
      });

      if (!res.ok) throw new Error('Failed to create assignment');

      const data = await res.json();
      setAssignments([...assignments, data.assignment]);
      setNewAssignment({ title: '', description: '', dueDate: '' });
      setShowAssignmentForm(false);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCreateQuiz = async (e) => {
    e.preventDefault();
    try {
      const headers = {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      };
      const res = await fetch('http://localhost:3001/api/quizzes', {
        method: 'POST',
        headers,
        body: JSON.stringify(newQuiz),
      });

      if (!res.ok) throw new Error('Failed to create quiz');

      const data = await res.json();
      setQuizzes([...quizzes, data.quiz]);
      setNewQuiz({ title: '', description: '', questions: [] });
      setShowQuizForm(false);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteAssignment = async (id) => {
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const res = await fetch(`http://localhost:3001/api/assignments/${id}`, {
        method: 'DELETE',
        headers,
      });

      if (!res.ok) throw new Error('Failed to delete assignment');

      setAssignments(assignments.filter(a => a.id !== id));
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteQuiz = async (id) => {
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const res = await fetch(`http://localhost:3001/api/quizzes/${id}`, {
        method: 'DELETE',
        headers,
      });

      if (!res.ok) throw new Error('Failed to delete quiz');

      setQuizzes(quizzes.filter(q => q.id !== id));
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <p>Loading...</p>;

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Teacher Dashboard</h1>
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
        <button onClick={() => setShowAssignmentForm(!showAssignmentForm)}>
          {showAssignmentForm ? 'Cancel' : '+ New Assignment'}
        </button>

        {showAssignmentForm && (
          <form onSubmit={handleCreateAssignment} className="form">
            <input
              type="text"
              placeholder="Title"
              value={newAssignment.title}
              onChange={(e) => setNewAssignment({ ...newAssignment, title: e.target.value })}
              required
            />
            <textarea
              placeholder="Description"
              value={newAssignment.description}
              onChange={(e) => setNewAssignment({ ...newAssignment, description: e.target.value })}
              required
            />
            <input
              type="date"
              value={newAssignment.dueDate}
              onChange={(e) => setNewAssignment({ ...newAssignment, dueDate: e.target.value })}
            />
            <button type="submit">Create</button>
          </form>
        )}

        {assignments.length === 0 ? (
          <p>No assignments yet.</p>
        ) : (
          <ul>
            {assignments.map((a) => (
              <li key={a.id}>
                <h3>{a.title}</h3>
                <p>{a.description}</p>
                {a.dueDate && <p>Due: {new Date(a.dueDate).toLocaleDateString()}</p>}
                <button onClick={() => handleDeleteAssignment(a.id)}>Delete</button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2>Quizzes</h2>
        <button onClick={() => setShowQuizForm(!showQuizForm)}>
          {showQuizForm ? 'Cancel' : '+ New Quiz'}
        </button>

        {showQuizForm && (
          <form onSubmit={handleCreateQuiz} className="form">
            <input
              type="text"
              placeholder="Title"
              value={newQuiz.title}
              onChange={(e) => setNewQuiz({ ...newQuiz, title: e.target.value })}
              required
            />
            <textarea
              placeholder="Description"
              value={newQuiz.description}
              onChange={(e) => setNewQuiz({ ...newQuiz, description: e.target.value })}
            />
            <p className="note">Note: Add questions in the next version</p>
            <button type="submit">Create</button>
          </form>
        )}

        {quizzes.length === 0 ? (
          <p>No quizzes yet.</p>
        ) : (
          <ul>
            {quizzes.map((q) => (
              <li key={q.id}>
                <h3>{q.title}</h3>
                <p>{q.description}</p>
                <p>{q.questions.length} questions</p>
                <button onClick={() => handleDeleteQuiz(q.id)}>Delete</button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

export default TeacherDashboard;
