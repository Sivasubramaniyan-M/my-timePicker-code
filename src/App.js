import React, { useState } from 'react';
import TimePickerPopup from './TimePickerPopup';
import './App.css';

function App() {
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [appointmentData, setAppointmentData] = useState(null);

  // Open popup
  const handleOpenPopup = () => {
    setIsPopupOpen(true);
  };

  // Close popup
  const handleClosePopup = () => {
    setIsPopupOpen(false);
  };

  // Save appointment data
  const handleSaveAppointment = (data) => {
    setAppointmentData(data);
    console.log('Appointment saved:', data);
    // You can add API call here
  };

  // Format time for display
  const formatTimeDisplay = (timeString) => {
    const [hours, minutes] = timeString.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  return (
    <div className="app">
      <div className="main-content">
        <h1>Appointment Scheduler</h1>
        
        <button 
          onClick={handleOpenPopup}
          className="schedule-btn"
        >
          📅 Schedule Appointment
        </button>

        {/* Display saved appointment data */}
        {appointmentData && (
          <div className="appointment-summary">
            <h3> Scheduled Appointment:</h3>
            <p><strong>Date:</strong> {appointmentData.appointmentDate}</p>
            <p><strong>Time Slot:</strong> {appointmentData.timeSlot} minutes</p>
            <p><strong>From:</strong> {formatTimeDisplay(appointmentData.fromTime)}</p>
            <p><strong>To:</strong> {formatTimeDisplay(appointmentData.toTime)}</p>
          </div>
        )}

        {/* Popup Component */}
        <TimePickerPopup
          isOpen={isPopupOpen}
          onClose={handleClosePopup}
          onSave={handleSaveAppointment}
          initialData={appointmentData}
        />
      </div>
    </div>
  );
}

export default App;