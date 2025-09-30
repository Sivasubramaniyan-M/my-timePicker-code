import React, { useState } from 'react';

function TimePickerPopup({ isOpen, onClose, onSave, initialData }) {
 
  const [formData, setFormData] = useState({
    appointmentDate: initialData?.appointmentDate || getTodayDate(),
    timeSlot: initialData?.timeSlot || 20,
    fromTime: initialData?.fromTime || '09:00',
    toTime: initialData?.toTime || '09:20'
  });

  function getTodayDate() {
    return new Date().toISOString().split('T')[0];
  }

  const timeToMinutes = (timeString) => {
    const [hours, minutes] = timeString.split(':').map(Number);
    return hours * 60 + minutes;
  };

  const minutesToTime = (totalMinutes) => {
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
  };

  const generateTimeSlots = (interval) => {
    const slots = [];
    const start = 8 * 60; 
    const end = 18 * 60;  
    const halfInterval = interval / 2;
    
    for (let minutes = start; minutes <= end; minutes += halfInterval) {
      const hours = Math.floor(minutes / 60);
      const mins = minutes % 60;
      const timeString = `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
      slots.push({
        value: timeString,
        display: formatTimeDisplay(timeString),
        isHalfSlot: minutes % interval !== 0 
      });
    }
    return slots;
  };

  const timeSlots = generateTimeSlots(formData.timeSlot);

  const findNextFullSlot = (fromTime, timeSlot) => {
    const fromMinutes = timeToMinutes(fromTime);
    const start = 8 * 60;
    const nextFullSlotMinutes = Math.ceil((fromMinutes - start) / timeSlot) * timeSlot + start;
    return minutesToTime(nextFullSlotMinutes);
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => {
      const newData = {
        ...prev,
        [field]: value
      };
      
      if (field === 'fromTime') {
        const nextFullSlot = findNextFullSlot(value, prev.timeSlot);
        newData.toTime = nextFullSlot;
      }
      
      if (field === 'timeSlot') {
        newData.fromTime = findNextFullSlot(prev.fromTime, value);
        newData.toTime = findNextFullSlot(newData.fromTime, value);
      }
      
      return newData;
    });
  };

  const exceedsOneHour = (fromTime, toTime) => {
    const fromMinutes = timeToMinutes(fromTime);
    const toMinutes = timeToMinutes(toTime);
    return (toMinutes - fromMinutes) > 120;
  };

  const getAvailableToTimes = () => {
    const fromMinutes = timeToMinutes(formData.fromTime);
    const maxToMinutes = fromMinutes + 120;
    
    const allAvailable = timeSlots.filter(slot => {
      const slotMinutes = timeToMinutes(slot.value);
      return slotMinutes > fromMinutes && slotMinutes <= maxToMinutes;
    });

    return allAvailable.sort((a, b) => {
      if (!a.isHalfSlot && b.isHalfSlot) return -1;
      if (a.isHalfSlot && !b.isHalfSlot) return 1;
      return timeToMinutes(a.value) - timeToMinutes(b.value);
    });
  };

  const handleSave = () => {
    if (formData.fromTime >= formData.toTime) {
      alert('"To Time" must be after "From Time"');
      return;
    }
    
    if (exceedsOneHour(formData.fromTime, formData.toTime)) {
      alert('Maximum selectable duration is 1 hour');
      return;
    }
    
    onSave(formData);
    onClose();
  };

  const handleCancel = () => {
    onClose();
  };

  function formatTimeDisplay(timeString) {
    const [hours, minutes] = timeString.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  }

  const calculateDuration = () => {
    const fromMinutes = timeToMinutes(formData.fromTime);
    const toMinutes = timeToMinutes(formData.toTime);
    return toMinutes - fromMinutes;
  };

  const availableToTimes = getAvailableToTimes();
  const duration = calculateDuration();

  if (!isOpen) return null;

  return (
    <div style={styles.overlay}>
      <div style={styles.container}>
        <div style={styles.header}>
          <h2 style={styles.title}>Schedule Appointment</h2>
          <button style={styles.closeButton} onClick={handleCancel}>×</button>
        </div>

        <div style={styles.body}>
          <div style={styles.formGroup}>
            <label style={styles.label}>Appointment Date:</label>
            <input
              type="date"
              value={formData.appointmentDate}
              onChange={(e) => handleInputChange('appointmentDate', e.target.value)}
              min={getTodayDate()}
              style={styles.input}
            />
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Time Slot Duration:</label>
            <div style={styles.slotButtons}>
              {[20, 30, 40].map((slot) => (
                <button
                  key={slot}
                  type="button"
                  onClick={() => handleInputChange('timeSlot', slot)}
                  style={{
                    ...styles.slotButton,
                    ...(formData.timeSlot === slot ? styles.slotButtonActive : {})
                  }}
                >
                  {slot} Minutes
                </button>
              ))}
            </div>
            <small style={styles.helperText}>
              Half slots will be available: {formData.timeSlot/2} min intervals
            </small>
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>From Time:</label>
            <select
              value={formData.fromTime}
              onChange={(e) => handleInputChange('fromTime', e.target.value)}
              style={styles.select}
            >
              {timeSlots.map((slot) => (
                <option key={slot.value} value={slot.value}>
                  {slot.display} {slot.isHalfSlot ? `(${formData.timeSlot/2}min)` : `(${formData.timeSlot}min)`}
                </option>
              ))}
            </select>
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>To Time:</label>
            <select
              value={formData.toTime}
              onChange={(e) => handleInputChange('toTime', e.target.value)}
              style={{
                ...styles.select,
                ...(availableToTimes.length === 0 ? styles.disabledSelect : {})
              }}
              disabled={availableToTimes.length === 0}
            >
              {availableToTimes.length > 0 ? (
                availableToTimes.map((slot) => (
                  <option key={slot.value} value={slot.value}>
                    {slot.display} {slot.isHalfSlot ? `(${formData.timeSlot/2}min)` : `(${formData.timeSlot}min)`}
                  </option>
                ))
              ) : (
                <option value="">No available slots within 2 hour</option>
              )}
            </select>
            {availableToTimes.length === 0 && (
              <small style={styles.errorText}>
                No available time slots within 1 hour from selected start time
              </small>
            )}
          </div>

          <div style={styles.formGroup}>
            <div style={styles.durationDisplay}>
              <strong>Selected Duration: {duration} minutes</strong>
              {duration > 120 && (
                <span style={styles.errorText}> (Exceeds 2 hour limit!)</span>
              )}
            </div>
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>
              Available Time Slots ({formData.timeSlot}min full, {formData.timeSlot/2}min half):
            </label>
            <div style={styles.timeGrid}>
              {timeSlots.map((slot) => {
                const isInRange = slot.value >= formData.fromTime && slot.value <= formData.toTime;
                const isSelectable = availableToTimes.some(available => available.value === slot.value);

                return (
                  <div
                    key={slot.value}
                    style={{
                      ...styles.timeSlot,
                      ...(isInRange ? styles.timeSlotSelected : {}),
                      ...(slot.isHalfSlot ? styles.halfTimeSlot : {}),
                      ...(!isSelectable && slot.value > formData.fromTime ? styles.timeSlotDisabled : {})
                    }}
                    title={slot.isHalfSlot ? `${formData.timeSlot/2} minute slot` : `${formData.timeSlot} minute slot`}
                  >
                    {slot.display}
                    <div style={styles.slotIndicator}>
                      {slot.isHalfSlot ? '½' : 'F'}
                    </div>
                  </div>
                );
              })}
            </div>
            <div style={styles.legend}>
              <div style={styles.legendItem}>
                <div style={{...styles.legendColor, ...styles.fullSlot}}></div>
                <span>Full Slot ({formData.timeSlot}min)</span>
              </div>
              <div style={styles.legendItem}>
                <div style={{...styles.legendColor, ...styles.halfSlot}}></div>
                <span>Half Slot ({formData.timeSlot/2}min)</span>
              </div>
            </div>
          </div>
        </div>

        <div style={styles.footer}>
          <button type="button" style={styles.cancelButton} onClick={handleCancel}>
            Cancel
          </button>
          <button 
            type="button" 
            style={{
              ...styles.saveButton,
              ...(exceedsOneHour(formData.fromTime, formData.toTime) ? styles.saveButtonDisabled : {})
            }} 
            onClick={handleSave}
            disabled={exceedsOneHour(formData.fromTime, formData.toTime)}
          >
            Save Appointment
          </button>
        </div>
      </div>
    </div>
  );
}

// Complete Styles
const styles = {
  overlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
    padding: '20px',
    backdropFilter: 'blur(2px)',
  },
  container: {
    background: 'white',
    borderRadius: '16px',
    boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
    width: '100%',
    maxWidth: '520px',
    maxHeight: '90vh',
    overflowY: 'auto',
    border: '1px solid #e1e5e9',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '24px',
    borderBottom: '1px solid #f0f0f0',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    borderRadius: '16px 16px 0 0',
    color: 'white',
  },
  title: {
    margin: 0,
    fontSize: '24px',
    fontWeight: '700',
    color: 'white',
  },
  closeButton: {
    background: 'rgba(255, 255, 255, 0.2)',
    border: 'none',
    fontSize: '28px',
    cursor: 'pointer',
    color: 'white',
    padding: 0,
    width: '36px',
    height: '36px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '50%',
    transition: 'all 0.2s ease',
    fontWeight: '300',
  },
  body: {
    padding: '28px',
    background: '#fafbfc',
  },
  formGroup: {
    marginBottom: '24px',
    background: 'white',
    padding: '20px',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.06)',
    border: '1px solid #f0f0f0',
  },
  label: {
    display: 'block',
    marginBottom: '10px',
    fontWeight: '600',
    color: '#2d3748',
    fontSize: '15px',
  },
  input: {
    width: '100%',
    padding: '14px',
    border: '2px solid #e2e8f0',
    borderRadius: '10px',
    fontSize: '15px',
    transition: 'all 0.2s ease',
    backgroundColor: '#fafbfc',
  },
  select: {
    width: '100%',
    padding: '14px',
    border: '2px solid #e2e8f0',
    borderRadius: '10px',
    fontSize: '15px',
    backgroundColor: '#fafbfc',
    transition: 'all 0.2s ease',
    cursor: 'pointer',
  },
  disabledSelect: {
    backgroundColor: '#f7fafc',
    color: '#a0aec0',
    cursor: 'not-allowed',
    borderColor: '#e2e8f0',
  },
  slotButtons: {
    display: 'flex',
    gap: '12px',
    marginBottom: '8px',
  },
  slotButton: {
    flex: 1,
    padding: '14px',
    backgroundColor: '#f7fafc',
    color: '#4a5568',
    border: '2px solid #e2e8f0',
    borderRadius: '10px',
    cursor: 'pointer',
    fontWeight: '600',
    fontSize: '14px',
    transition: 'all 0.2s ease',
  },
  slotButtonActive: {
    backgroundColor: '#4299e1',
    color: 'white',
    borderColor: '#4299e1',
    transform: 'translateY(-1px)',
    boxShadow: '0 4px 12px rgba(66, 153, 225, 0.3)',
  },
  timeGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))',
    gap: '10px',
    maxHeight: '180px',
    overflowY: 'auto',
    padding: '16px',
    border: '2px solid #f0f0f0',
    borderRadius: '10px',
    background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
    scrollbarWidth: 'thin',
    scrollbarColor: '#cbd5e0 #f7fafc',
  },
  timeSlot: {
    padding: '12px 6px',
    textAlign: 'center',
    background: 'white',
    border: '2px solid #e2e8f0',
    borderRadius: '8px',
    fontSize: '13px',
    position: 'relative',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    fontWeight: '500',
    color: '#4a5568',
  },
  halfTimeSlot: {
    background: 'linear-gradient(135deg, #fffaf0 0%, #fed7aa 100%)',
    borderColor: '#fed7aa',
    color: '#7c2d12',
  },
  timeSlotSelected: {
    background: 'linear-gradient(135deg, #c6f6d5 0%, #68d391 100%)',
    borderColor: '#48bb78',
    color: '#22543d',
    fontWeight: '700',
    transform: 'scale(1.05)',
    boxShadow: '0 4px 12px rgba(72, 187, 120, 0.3)',
  },
  timeSlotDisabled: {
    background: '#f7fafc',
    color: '#a0aec0',
    borderColor: '#e2e8f0',
    opacity: 0.5,
    cursor: 'not-allowed',
  },
  slotIndicator: {
    position: 'absolute',
    top: '4px',
    right: '4px',
    fontSize: '10px',
    fontWeight: '800',
    color: '#718096',
    background: 'rgba(255, 255, 255, 0.8)',
    borderRadius: '3px',
    padding: '1px 3px',
  },
  footer: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '14px',
    padding: '24px',
    borderTop: '1px solid #f0f0f0',
    background: '#fafbfc',
    borderRadius: '0 0 16px 16px',
  },
  cancelButton: {
    padding: '14px 28px',
    background: 'linear-gradient(135deg, #a0aec0 0%, #718096 100%)',
    color: 'white',
    border: 'none',
    borderRadius: '10px',
    cursor: 'pointer',
    fontWeight: '600',
    fontSize: '15px',
    transition: 'all 0.2s ease',
    minWidth: '100px',
  },
  saveButton: {
    padding: '14px 28px',
    background: 'linear-gradient(135deg, #48bb78 0%, #38a169 100%)',
    color: 'white',
    border: 'none',
    borderRadius: '10px',
    cursor: 'pointer',
    fontWeight: '600',
    fontSize: '15px',
    transition: 'all 0.2s ease',
    minWidth: '140px',
  },
  saveButtonDisabled: {
    background: 'linear-gradient(135deg, #a0aec0 0%, #718096 100%)',
    cursor: 'not-allowed',
    transform: 'none',
  },
  helperText: {
    color: '#718096',
    fontSize: '13px',
    fontStyle: 'italic',
  },
  errorText: {
    color: '#e53e3e',
    fontSize: '13px',
    fontWeight: '500',
    marginTop: '6px',
    display: 'block',
  },
  durationDisplay: {
    padding: '16px',
    background: 'linear-gradient(135deg, #ebf8ff 0%, #bee3f8 100%)',
    borderRadius: '10px',
    textAlign: 'center',
    border: '2px solid #90cdf4',
    fontWeight: '600',
    color: '#2b6cb0',
    fontSize: '15px',
  },
  legend: {
    display: 'flex',
    gap: '20px',
    marginTop: '14px',
    fontSize: '13px',
    justifyContent: 'center',
    flexWrap: 'wrap',
  },
  legendItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    color: '#4a5568',
  },
  legendColor: {
    width: '18px',
    height: '18px',
    borderRadius: '4px',
    border: '2px solid #e2e8f0',
  },
  fullSlot: {
    backgroundColor: 'white',
  },
  halfSlot: {
    backgroundColor: '#fed7aa',
  },
};

// Add hover effects
Object.assign(styles.closeButton, {
  ':hover': {
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    transform: 'scale(1.1)',
  }
});

Object.assign(styles.slotButton, {
  ':hover': {
    backgroundColor: '#edf2f7',
    borderColor: '#cbd5e0',
    transform: 'translateY(-1px)',
  }
});

Object.assign(styles.cancelButton, {
  ':hover': {
    transform: 'translateY(-1px)',
    boxShadow: '0 4px 12px rgba(160, 174, 192, 0.3)',
  }
});

Object.assign(styles.saveButton, {
  ':hover': {
    transform: 'translateY(-1px)',
    boxShadow: '0 4px 12px rgba(72, 187, 120, 0.4)',
  }
});

Object.assign(styles.timeSlot, {
  ':hover': {
    transform: 'translateY(-1px)',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
  }
});

Object.assign(styles.input, {
  ':focus': {
    outline: 'none',
    borderColor: '#4299e1',
    boxShadow: '0 0 0 3px rgba(66, 153, 225, 0.1)',
  }
});

Object.assign(styles.select, {
  ':focus': {
    outline: 'none',
    borderColor: '#4299e1',
    boxShadow: '0 0 0 3px rgba(66, 153, 225, 0.1)',
  }
});

export default TimePickerPopup;