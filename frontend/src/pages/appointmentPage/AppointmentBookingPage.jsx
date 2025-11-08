import React from 'react';
import { useNavigate } from 'react-router-dom';
import AppointmentBooking from '../../components/AppointmentBooking';
import { ArrowLeft } from 'lucide-react';

const AppointmentBookingPage = () => {
  const navigate = useNavigate();

  return (
    <div style={{ padding: '2rem 0' }}>
      <div className="container">
        <button 
          className="btn btn-outline" 
          style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
          onClick={() => navigate('/dashboard')}
        >
          <ArrowLeft size={16} />
          Back to Dashboard
        </button>
        
        <AppointmentBooking />
      </div>
    </div>
  );
};

export default AppointmentBookingPage;