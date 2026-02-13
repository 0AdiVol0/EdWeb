import './App.css';
import { useState, useEffect } from 'react';
import LoginPage from './LoginPage';
import StudentDashboard from './StudentDashboard';
import TeacherDashboard from './TeacherDashboard';
import MainContent from './MainContent';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const params = new URLSearchParams(window.location.search);
  const isDev = process.env.NODE_ENV === 'development';
  const bypassLogin = isDev && (params.get('bypassLogin') === '1' || window.localStorage.getItem('bypassLogin') === '1');

  useEffect(() => {
    // Check if user is already logged in
    const token = localStorage.getItem('token');
    const userId = localStorage.getItem('userId');
    const username = localStorage.getItem('username');
    const role = localStorage.getItem('role');

    if (token && userId && username && role) {
      setUser({ userId, username, role, token });
    }
    setLoading(false);
  }, []);

  const handleLogin = (userData) => {
    setUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    localStorage.removeItem('username');
    localStorage.removeItem('role');
    setUser(null);
  };

  if (loading) {
    return <div className="App"><p>Loading...</p></div>;
  }

  return (
    <div className="App">
      {bypassLogin && <MainContent />}
      {!user && !bypassLogin && <LoginPage onLogin={handleLogin} />}
      {user && user.role === 'student' && (
        <StudentDashboard user={user} token={user.token} onLogout={handleLogout} />
      )}
      {user && user.role === 'teacher' && (
        <TeacherDashboard user={user} token={user.token} onLogout={handleLogout} />
      )}
    </div>
  );
}

export default App;
