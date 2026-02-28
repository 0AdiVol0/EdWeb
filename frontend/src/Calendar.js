import React, { useState, useEffect } from 'react';
import { Calendar, dateFnsLocalizer } from 'react-big-calendar';
import format from 'date-fns/format';
import parse from 'date-fns/parse';
import startOfWeek from 'date-fns/startOfWeek';
import getDay from 'date-fns/getDay';
import enUS from 'date-fns/locale/en-US';
import 'react-big-calendar/lib/css/react-big-calendar.css'; // Default styles
import './Calendar.css'; // Custom styles
import EventModal from './EventModal';

const locales = {
  'en-US': enUS,
};

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek,
  getDay,
  locales,
});

const MyCalendar = ({ role, token }) => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [view, setView] = useState('month'); // Track current view
  
  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [modalMode, setModalMode] = useState('add'); // 'add' or 'view'

  useEffect(() => {
    fetchEvents();
  }, [token]); // Re-fetch if token changes

  const fetchEvents = async () => {
    setLoading(true);
    setError('');
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const response = await fetch('http://localhost:3001/api/events', { headers });
      if (!response.ok) {
        throw new Error('Failed to fetch events');
      }
      const data = await response.json();
      // Format dates for react-big-calendar
      const formattedEvents = data.map(event => ({
        ...event,
        start: new Date(event.start),
        end: new Date(event.end),
      }));
      setEvents(formattedEvents);
    } catch (err) {
      setError(err.message);
      console.error("Error fetching events:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectSlot = ({ start, end }) => {
    // Only allow teachers to add events
    if (role === 'teacher') {
      // Open modal for adding new event
      setSelectedSlot({ start, end });
      setSelectedEvent(null);
      setModalMode('add');
      setIsModalOpen(true);
    } else {
      // Optionally show a message to students that they cannot edit
      console.log('Students can view events but not add them.');
    }
  };

  const handleSelectEvent = (event) => {
    // Display event details - show modal for both teachers and students
    setSelectedEvent(event);
    setSelectedSlot(null);
    setModalMode('view');
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedSlot(null);
    setSelectedEvent(null);
    setModalMode('add');
  };

  const handleEventSubmit = async (eventDetails) => {
    try {
      const headers = {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      };
      
      const response = await fetch('http://localhost:3001/api/events', {
        method: 'POST',
        headers,
        body: JSON.stringify(eventDetails),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create event');
      }

      const createdEvent = await response.json();
      // Add the new event to the state
      setEvents([...events, {
        ...createdEvent,
        start: new Date(createdEvent.start),
        end: new Date(createdEvent.end),
      }]);
      alert('Event created successfully!');
      handleCloseModal();
    } catch (err) {
      setError(err.message);
      alert(`Error: ${err.message}`);
      console.error("Error saving event:", err);
    }
  };

  const handleEventDelete = async () => {
    if (!selectedEvent) {
      alert('No event selected');
      return;
    }
    
    console.log('Deleting event with id:', selectedEvent.id);
    
    try {
      const headers = {
        Authorization: `Bearer ${token}`,
      };
      
      const response = await fetch(`http://localhost:3001/api/events/${selectedEvent.id}`, {
        method: 'DELETE',
        headers,
      });

      console.log('Delete response status:', response.status);
      
      if (!response.ok) {
        const responseText = await response.text();
        console.error('Error response:', responseText);
        try {
          const errorData = JSON.parse(responseText);
          throw new Error(errorData.error || 'Failed to delete event');
        } catch (parseErr) {
          throw new Error(`Failed to delete event: ${response.status} - ${responseText}`);
        }
      }

      const result = await response.json();
      console.log('Delete result:', result);

      // Remove the event from state
      setEvents(events.filter(e => e.id !== selectedEvent.id));
      alert('Event deleted successfully!');
      handleCloseModal();
    } catch (err) {
      console.error("Error deleting event:", err);
      alert(`Error deleting event: ${err.message}`);
    }
  };

  // Disable adding events for students if they are not teachers
  const customToolbar = (toolbar) => {
    const changeView = (newView) => {
      setView(newView);
      toolbar.onView(newView);
    };
    const goToBack = () => toolbar.onNavigate('PREV');
    const goToNext = () => toolbar.onNavigate('NEXT');
    const goToToday = () => toolbar.onNavigate('TODAY');

    return (
      <div className="rbc-toolbar custom-toolbar">
        <div className="toolbar-group">
          <button type="button" onClick={goToToday} className="rbc-button nav-button">
            Today
          </button>
          <div className="rbc-btn-group">
            <button type="button" onClick={goToBack} className="rbc-button">
              <i className="fas fa-chevron-left"></i>
            </button>
            <button type="button" onClick={goToNext} className="rbc-button">
              <i className="fas fa-chevron-right"></i>
            </button>
          </div>
        </div>
        <span className="rbc-toolbar-label">{toolbar.label}</span>
        <div className="rbc-btn-group view-buttons">
          <button
            type="button"
            className={`rbc-button view-button ${view === 'month' ? 'active' : ''}`}
            onClick={() => changeView('month')}
            title="Month View"
          >
            <i className="fas fa-th"></i>
            <span className="view-text">Month</span>
          </button>
          <button
            type="button"
            className={`rbc-button view-button ${view === 'day' ? 'active' : ''}`}
            onClick={() => changeView('day')}
            title="Day View"
          >
            <i className="fas fa-window-maximize"></i>
            <span className="view-text">Day</span>
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="calendar-container">
      {loading && <p>Loading calendar...</p>}
      {error && <p className="error">{error}</p>}
      {!loading && !error && (
        <Calendar
          localizer={localizer}
          events={events}
          startAccessor="start"
          endAccessor="end"
          selectable={role === 'teacher'} // Only allow selection for teachers
          onSelectSlot={handleSelectSlot}
          onSelectEvent={handleSelectEvent}
          view={view}
          onView={setView}
          components={{
            toolbar: customToolbar, // Use custom toolbar
          }}
          defaultView="month"
        />
      )}
      
      {/* Event Modal */}
      <EventModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onSubmit={handleEventSubmit}
        onDelete={handleEventDelete}
        event={selectedEvent}
        selectedSlot={selectedSlot}
        isTeacher={role === 'teacher'}
      />
    </div>
  );
};

export default MyCalendar;
