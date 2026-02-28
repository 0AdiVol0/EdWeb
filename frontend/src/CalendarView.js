import React from 'react';
import MyCalendar from './Calendar'; // Assuming MyCalendar is the main component from Calendar.js

const CalendarView = ({ user, token }) => {
  // User might not be available if accessed directly without login, though protected by App.js
  if (!user) {
    // Handle case where user is not logged in, though App.js should prevent this for authenticated views
    return <div>Please log in to view the calendar.</div>;
  }

  return (
    <div className="page-content"> {/* A wrapper for page content */}
      <h2>EdWeb Calendar</h2>
      <MyCalendar role={user.role} token={token} />
    </div>
  );
};

export default CalendarView;
