import './App.css';
import { useState, useEffect } from 'react';
import LoginPage from './LoginPage';
import StudentDashboard from './StudentDashboard';
import TeacherDashboard from './TeacherDashboard';
import MainContent from './MainContent';
import Sidebar from './Sidebar';
import CalendarView from './CalendarView'; // Import CalendarView

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentHash, setCurrentHash] = useState(window.location.hash); // New state for current hash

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

  // Effect to listen for hash changes
  useEffect(() => {
    const handleHashChange = () => {
      setCurrentHash(window.location.hash);
    };

    window.addEventListener('hashchange', handleHashChange);

    return () => {
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, []); // Empty dependency array means this effect runs once on mount and cleans up on unmount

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

  let currentViewComponent = null;

  if (bypassLogin) {
    currentViewComponent = <MainContent />;
  } else if (!user) {
    currentViewComponent = <LoginPage onLogin={handleLogin} />;
  } else {
    // User is logged in, determine view based on currentHash state
    switch (currentHash) {
      case '#calendar':
        currentViewComponent = <CalendarView user={user} token={user.token} />;
        break;
      case '#student-dashboard':
      case '#': // Default to student dashboard if hash is empty or '#'
        if (user.role === 'student') {
          currentViewComponent = <StudentDashboard user={user} token={user.token} onLogout={handleLogout} />;
        } else {
          currentViewComponent = <TeacherDashboard user={user} token={user.token} onLogout={handleLogout} />;
        }
        break;
      case '#teacher-dashboard':
        if (user.role === 'teacher') {
          currentViewComponent = <TeacherDashboard user={user} token={user.token} onLogout={handleLogout} />;
        } else {
          currentViewComponent = <StudentDashboard user={user} token={user.token} onLogout={handleLogout} />;
        }
        break;
      default:
        // Fallback to default dashboard for the user's role if hash is unrecognized
        if (user.role === 'student') {
          currentViewComponent = <StudentDashboard user={user} token={user.token} onLogout={handleLogout} />;
        } else {
          currentViewComponent = <TeacherDashboard user={user} token={user.token} onLogout={handleLogout} />;
        }
        break;
    }
  }

  // Render layout based on whether user is logged in and not bypassing
  if (user && !bypassLogin) {
    return (
      <div className="app-dashboard-layout">
        <Sidebar role={user.role} />
        <div className="app-main-content">
          {currentViewComponent}
        </div>
      </div>
    );
  } else {
    // Render for login page or bypass
    return (
      <div className="App">
        {currentViewComponent}
      </div>
    );
  }
}

export default App;
