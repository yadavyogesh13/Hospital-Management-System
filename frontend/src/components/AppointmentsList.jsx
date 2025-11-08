import React, { useState, useEffect } from 'react';
import { useToast } from '../contexts/ToastContext';
import { appointmentService } from '../services/appointmentService';
import { Calendar, Clock, User, Stethoscope, MapPin, X } from 'lucide-react';

const AppointmentList = ({ userRole }) => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addToast } = useToast();

  useEffect(() => {
    loadAppointments();
  }, []);

  const loadAppointments = async () => {
    try {
      let response;
      if (userRole === 'patient') {
        response = await appointmentService.getMyAppointments();
      } else if (userRole === 'doctor') {
        response = await appointmentService.getDoctorAppointments();
      } else {
        response = await appointmentService.getAllAppointments();
      }

      if (response.success) {
        setAppointments(response.data);
      }
    } catch (error) {
      console.error('Error loading appointments:', error);
      addToast('Failed to load appointments', 'error');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      scheduled: 'blue',
      confirmed: 'green',
      completed: 'gray',
      cancelled: 'red',
      no_show: 'orange'
    };
    return colors[status] || 'gray';
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleCancel = async (appointmentId) => {
    if (window.confirm('Are you sure you want to cancel this appointment?')) {
      try {
        const result = await appointmentService.cancelAppointment(appointmentId);
        if (result.success) {
          addToast('Appointment cancelled successfully', 'success');
          loadAppointments(); // Refresh the list
        }
      } catch (error) {
        const errorMessage = error.response?.data?.message || 'Failed to cancel appointment';
        addToast(errorMessage, 'error');
      }
    }
  };

  if (loading) {
    return <div className="loading">Loading appointments...</div>;
  }

  return (
    <div className="card">
      <h3 style={{
        fontSize: '1.25rem',
        fontWeight: '600',
        marginBottom: '1.5rem',
        color: '#1e293b'
      }}>
        {userRole === 'patient' ? 'My Appointments' : 
         userRole === 'doctor' ? 'My Schedule' : 'All Appointments'}
      </h3>

      {appointments.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '2rem', color: '#64748b' }}>
          <Calendar size={48} style={{ margin: '0 auto 1rem', color: '#cbd5e1' }} />
          <p>No appointments found.</p>
          {userRole === 'patient' && (
            <button 
              className="btn btn-primary"
              style={{ marginTop: '1rem' }}
              onClick={() => window.location.href = '/book-appointment'}
            >
              Book Your First Appointment
            </button>
          )}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {appointments.map((appointment) => (
            <div
              key={appointment.id}
              style={{
                border: '1px solid var(--border-color)',
                borderRadius: '0.75rem',
                padding: '1.25rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                transition: 'all 0.2s',
                opacity: appointment.status === 'cancelled' ? 0.7 : 1,
                backgroundColor: appointment.status === 'cancelled' ? '#f8fafc' : 'white'
              }}
            >
              <div style={{ display: 'flex', gap: '1rem', flex: 1 }}>
                <div style={{
                  width: '3rem',
                  height: '3rem',
                  borderRadius: '0.5rem',
                  backgroundColor: appointment.status === 'cancelled' ? '#e5e7eb' : '#dbeafe',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: appointment.status === 'cancelled' ? '#6b7280' : '#2563eb',
                  flexShrink: 0
                }}>
                  {appointment.status === 'cancelled' ? <X size={20} /> : <Calendar size={20} />}
                </div>

                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                    <Stethoscope size={16} style={{ color: '#64748b' }} />
                    <span style={{ 
                      fontWeight: '600', 
                      color: appointment.status === 'cancelled' ? '#6b7280' : '#1e293b',
                      textDecoration: appointment.status === 'cancelled' ? 'line-through' : 'none'
                    }}>
                      {userRole === 'patient' 
                        ? `Dr. ${appointment.Doctor?.firstName} ${appointment.Doctor?.lastName}`
                        : `${appointment.Patient?.User?.firstName} ${appointment.Patient?.User?.lastName}`
                      }
                    </span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                    <Clock size={14} style={{ color: '#64748b' }} />
                    <span style={{ 
                      color: '#64748b', 
                      fontSize: '0.875rem',
                      textDecoration: appointment.status === 'cancelled' ? 'line-through' : 'none'
                    }}>
                      {formatDate(appointment.appointmentDate)} at {formatTime(appointment.appointmentDate)}
                    </span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                    <MapPin size={14} style={{ color: '#64748b' }} />
                    <span style={{ 
                      color: '#64748b', 
                      fontSize: '0.875rem',
                      textDecoration: appointment.status === 'cancelled' ? 'line-through' : 'none'
                    }}>
                      {appointment.type.replace('_', ' ').toUpperCase()} • {appointment.duration} mins
                    </span>
                  </div>

                  {appointment.reason && (
                    <p style={{ 
                      color: '#64748b', 
                      fontSize: '0.875rem', 
                      margin: 0,
                      textDecoration: appointment.status === 'cancelled' ? 'line-through' : 'none'
                    }}>
                      Reason: {appointment.reason}
                    </p>
                  )}
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.5rem' }}>
                <span
                  style={{
                    padding: '0.25rem 0.75rem',
                    borderRadius: '1rem',
                    fontSize: '0.75rem',
                    fontWeight: '500',
                    backgroundColor: `var(--${getStatusColor(appointment.status)}-color)`,
                    color: 'white'
                  }}
                >
                  {appointment.status.replace('_', ' ').toUpperCase()}
                </span>
                
                {appointment.status === 'scheduled' && userRole === 'patient' && (
                  <button
                    className="btn btn-outline"
                    style={{ padding: '0.25rem 0.75rem', fontSize: '0.75rem' }}
                    onClick={() => handleCancel(appointment.id)}
                  >
                    Cancel
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AppointmentList;