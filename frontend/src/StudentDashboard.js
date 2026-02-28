import React, { useState, useEffect } from 'react';

function StudentDashboard({ user, token, onLogout }) {
  const [assignments, setAssignments] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [upcomingDeadlines, setUpcomingDeadlines] = useState([]);
  const [scores, setScores] = useState([]);
  const [doubtMessage, setDoubtMessage] = useState('');
  const [doubtSubmitted, setDoubtSubmitted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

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

      // Process upcoming deadlines (assignments with due dates)
      const now = new Date();
      const upcoming = assignmentData
        .filter(a => a.dueDate && new Date(a.dueDate) > now)
        .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
        .slice(0, 5);
      setUpcomingDeadlines(upcoming);

      // Mock scores data - in a real app this would come from a scores API
      const mockScores = [
        { id: '1', title: 'Math Quiz 1', score: 85, total: 100, date: '2024-02-20' },
        { id: '2', title: 'English Assignment 1', score: 92, total: 100, date: '2024-02-18' },
        { id: '3', title: 'Science Quiz 2', score: 78, total: 100, date: '2024-02-15' },
      ];
      setScores(mockScores);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDoubtSubmit = async (e) => {
    e.preventDefault();
    if (!doubtMessage.trim()) return;

    try {
      // Post doubt message - in a real app this would call an API
      console.log('Doubt submitted:', doubtMessage);
      setDoubtSubmitted(true);
      setDoubtMessage('');
      
      setTimeout(() => {
        setDoubtSubmitted(false);
      }, 3000);
    } catch (err) {
      setError('Failed to submit doubt');
    }
  };

  const calculateProgress = () => {
    if (assignments.length === 0) return 0;
    // Mock calculation - in a real app this would be based on actual submission status
    return Math.floor(Math.random() * 40) + 60; // Random between 60-100
  };

  const calculateAverageScore = () => {
    if (scores.length === 0) return 0;
    const avg = scores.reduce((sum, s) => sum + (s.score / s.total * 100), 0) / scores.length;
    return Math.round(avg);
  };

  if (loading) return <p>Loading...</p>;

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Student Dashboard</h1>
        <div>
          <span>Welcome, {user.username}</span>
          <button className="logout-btn" onClick={onLogout}>Logout</button>
        </div>
      </div>

      {error && <p className="error">{error}</p>}
      {doubtSubmitted && <p className="success">Doubt submitted successfully!</p>}

      <div className="dashboard-grid">
        {/* Upcoming Deadlines */}
        <section className="dashboard-card">
          <h2>📅 Upcoming Deadlines</h2>
          {upcomingDeadlines.length === 0 ? (
            <p className="empty-state">No upcoming deadlines</p>
          ) : (
            <div className="deadlines-list">
              {upcomingDeadlines.map((a) => {
                const dueDate = new Date(a.dueDate);
                const today = new Date();
                const daysLeft = Math.ceil((dueDate - today) / (1000 * 60 * 60 * 24));
                
                return (
                  <div key={a.id} className="deadline-item">
                    <div className="deadline-header">
                      <h4>{a.title}</h4>
                      <span className={`days-badge ${daysLeft <= 3 ? 'urgent' : ''}`}>
                        {daysLeft} days left
                      </span>
                    </div>
                    <p className="deadline-date">
                      Due: {dueDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* View Scores */}
        <section className="dashboard-card">
          <h2>📊 Assignment & Quiz Scores</h2>
          {scores.length === 0 ? (
            <p className="empty-state">No scores available yet</p>
          ) : (
            <div className="scores-container">
              <div className="average-score">
                <div className="score-circle">
                  <span className="score-value">{calculateAverageScore()}%</span>
                  <span className="score-label">Average</span>
                </div>
              </div>
              <div className="scores-list">
                {scores.map((s) => (
                  <div key={s.id} className="score-item">
                    <div className="score-info">
                      <h5>{s.title}</h5>
                      <span className="score-date">{new Date(s.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                    </div>
                    <div className="score-value-badge">
                      <span className="score-number">{s.score}/{s.total}</span>
                      <div className="score-bar">
                        <div className="score-progress" style={{ width: `${(s.score / s.total) * 100}%` }}></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Progress Tracker */}
        <section className="dashboard-card">
          <h2>📈 Progress Tracker</h2>
          <div className="progress-container">
            <div className="progress-stat">
              <h4>Overall Progress</h4>
              <div className="progress-bar-large">
                <div className="progress-fill" style={{ width: `${calculateProgress()}%` }}></div>
              </div>
              <span className="progress-percentage">{calculateProgress()}% Complete</span>
            </div>
            <div className="progress-stats-grid">
              <div className="stat-box">
                <span className="stat-number">{assignments.length}</span>
                <span className="stat-label">Assignments</span>
              </div>
              <div className="stat-box">
                <span className="stat-number">{quizzes.length}</span>
                <span className="stat-label">Quizzes</span>
              </div>
              <div className="stat-box">
                <span className="stat-number">{scores.length}</span>
                <span className="stat-label">Completed</span>
              </div>
            </div>
          </div>
        </section>

        {/* Message Doubts */}
        <section className="dashboard-card">
          <h2>💬 Message Your Doubts</h2>
          <form onSubmit={handleDoubtSubmit} className="doubt-form">
            <textarea
              placeholder="Ask your question or share your doubt here..."
              value={doubtMessage}
              onChange={(e) => setDoubtMessage(e.target.value)}
              rows="5"
              className="doubt-textarea"
            />
            <button type="submit" className="submit-doubt-btn">Send Doubt</button>
          </form>
          <p className="doubt-note">Teachers will review and respond to your doubts shortly.</p>
        </section>
      </div>
    </div>
  );
}

export default StudentDashboard;
