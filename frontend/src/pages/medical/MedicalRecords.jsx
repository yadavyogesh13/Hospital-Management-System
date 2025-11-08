import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, FileText } from 'lucide-react';

const MedicalRecords = () => {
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
        
        <div className="card">
          <h1 style={{
            fontSize: '1.875rem',
            fontWeight: 'bold',
            marginBottom: '1.5rem',
            color: '#1e293b',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem'
          }}>
            <FileText size={24} />
            Medical Records
          </h1>
          
          <div style={{ color: '#64748b', textAlign: 'center', padding: '2rem' }}>
            <FileText size={48} style={{ margin: '0 auto 1rem', color: '#cbd5e1' }} />
            <h3 style={{ color: '#64748b', marginBottom: '0.5rem' }}>No Medical Records</h3>
            <p>
              Your medical records will appear here after your first doctor's visit.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MedicalRecords;