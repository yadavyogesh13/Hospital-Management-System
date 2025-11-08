import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../contexts/ToastContext';
import { doctorService } from '../services/doctorService';
import { appointmentService } from '../services/appointmentService';
import { Calendar, Clock, User, Stethoscope } from 'lucide-react';

const AppointmentBooking = () => {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    doctorId: '',
    appointmentDate: '',
    appointmentTime: '',
    duration: 30,
    type: 'consultation',
    reason: ''
  });

  const navigate = useNavigate();
  const { addToast } = useToast();

  useEffect(() => {
    loadDoctors();
  }, []);

  const loadDoctors = async () => {
    try {
      const response = await doctorService.getDoctors();
      if (response.success) {
        setDoctors(response.data);
      }
    } catch (error) {
      console.error('Error loading doctors:', error);
      addToast('Failed to load doctors', 'error');
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const appointmentDateTime = `${formData.appointmentDate}T${formData.appointmentTime}`;
      
      const appointmentData = {
        doctorId: formData.doctorId,
        appointmentDate: appointmentDateTime,
        duration: parseInt(formData.duration),
        type: formData.type,
        reason: formData.reason
      };

      const result = await appointmentService.bookAppointment(appointmentData);
      
      if (result.success) {
        addToast('Appointment booked successfully!', 'success');
        
        // Reset form
        setFormData({
          doctorId: '',
          appointmentDate: '',
          appointmentTime: '',
          duration: 30,
          type: 'consultation',
          reason: ''
        });

        // Redirect to appointments page after 1 second
        setTimeout(() => {
          navigate('/appointments');
        }, 1000);
      }
    } catch (error) {
      console.error('Error booking appointment:', error);
      const errorMessage = error.response?.data?.message || 'Failed to book appointment';
      addToast(errorMessage, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <h2 style={{
        fontSize: '1.5rem',
        fontWeight: 'bold',
        marginBottom: '1.5rem',
        color: '#1e293b',
        display: 'flex',
        alignItems: 'center',
        gap: '0.5rem'
      }}>
        <Calendar size={24} />
        Book Appointment
      </h2>

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label">
            <Stethoscope size={16} style={{ marginRight: '0.5rem' }} />
            Select Doctor
          </label>
          <select
            name="doctorId"
            value={formData.doctorId}
            onChange={handleChange}
            className="form-input"
            required
          >
            <option value="">Choose a doctor</option>
            {doctors.map(doctor => (
              <option key={doctor.id} value={doctor.id}>
                Dr. {doctor.firstName} {doctor.lastName} 
                {doctor.DoctorProfile && ` - ${doctor.DoctorProfile.specialization}`}
              </option>
            ))}
          </select>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div className="form-group">
            <label className="form-label">
              <Calendar size={16} style={{ marginRight: '0.5rem' }} />
              Date
            </label>
            <input
              type="date"
              name="appointmentDate"
              value={formData.appointmentDate}
              onChange={handleChange}
              className="form-input"
              min={new Date().toISOString().split('T')[0]}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">
              <Clock size={16} style={{ marginRight: '0.5rem' }} />
              Time
            </label>
            <input
              type="time"
              name="appointmentTime"
              value={formData.appointmentTime}
              onChange={handleChange}
              className="form-input"
              required
            />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div className="form-group">
            <label className="form-label">Duration (minutes)</label>
            <select
              name="duration"
              value={formData.duration}
              onChange={handleChange}
              className="form-input"
            >
              <option value={15}>15 minutes</option>
              <option value={30}>30 minutes</option>
              <option value={45}>45 minutes</option>
              <option value={60}>60 minutes</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Appointment Type</label>
            <select
              name="type"
              value={formData.type}
              onChange={handleChange}
              className="form-input"
            >
              <option value="consultation">Consultation</option>
              <option value="follow_up">Follow-up</option>
              <option value="checkup">Checkup</option>
              <option value="emergency">Emergency</option>
            </select>
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">
            <User size={16} style={{ marginRight: '0.5rem' }} />
            Reason for Visit
          </label>
          <textarea
            name="reason"
            value={formData.reason}
            onChange={handleChange}
            className="form-input"
            rows="3"
            placeholder="Please describe the reason for your visit..."
          />
        </div>

        <button
          type="submit"
          className="btn btn-primary"
          style={{ width: '100%' }}
          disabled={loading}
        >
          {loading ? 'Booking Appointment...' : 'Book Appointment'}
        </button>
      </form>
    </div>
  );
};

export default AppointmentBooking;