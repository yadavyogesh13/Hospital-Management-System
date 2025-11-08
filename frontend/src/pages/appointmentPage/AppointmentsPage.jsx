import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import AppointmentList from '../../components/AppointmentsList';
import { ArrowLeft, Plus } from 'lucide-react';

const AppointmentsPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  return (
    <div style={{ padding: '2rem 0' }}>
      <div className="container">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <button 
            className="btn btn-outline" 
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
            onClick={() => navigate('/dashboard')}
          >
            <ArrowLeft size={16} />
            Back to Dashboard
          </button>

          {user?.role === 'patient' && (
            <button 
              className="btn btn-primary"
              style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
              onClick={() => navigate('/book-appointment')}
            >
              <Plus size={16} />
              Book New Appointment
            </button>
          )}
        </div>

        <AppointmentList userRole={user?.role} />
      </div>
    </div>
  );
};

export default AppointmentsPage;