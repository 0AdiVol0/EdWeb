import React from 'react';
import './Sidebar.css';

const Sidebar = ({ role }) => {
  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <h3>EdWeb</h3>
      </div>
      <ul className="sidebar-nav">
        {role === 'student' && (
          <>
            <li><a href="#student-dashboard">Dashboard</a></li>
            <li><a href="#assignments">Assignments</a></li>
            <li><a href="#materials">Study Materials</a></li>
            <li><a href="#quizzes">Quizzes</a></li>
            <li><a href="#calendar">Calendar</a></li> {/* Add Calendar link */}
            {/* <li><a href="#grades">Grades</a></li> */} {/* Remove Grades link */}
          </>
        )}
        {role === 'teacher' && (
          <>
            <li><a href="#teacher-dashboard">Dashboard</a></li>
            <li><a href="#manage-assignments">Manage Assignments</a></li>
            <li><a href="#manage-materials">Manage Materials</a></li>
            <li><a href="#manage-quizzes">Manage Quizzes</a></li>
            <li><a href="#calendar">Calendar</a></li> {/* Add Calendar link */}
            <li><a href="#students">Students</a></li>
          </>
        )}
      </ul>
      <div className="sidebar-footer">
        <p>&copy; 2026 EdWeb</p>
      </div>
    </div>
  );
};

export default Sidebar;
