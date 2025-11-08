import React from 'react';
import { useNavigate } from 'react-router-dom';
import DoctorProfile from '../../components/DoctorProfile';
import { ArrowLeft } from 'lucide-react';

const DoctorProfilePage = () => {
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
        
        <DoctorProfile />
      </div>
    </div>
  );
};

export default DoctorProfilePage;