import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Users, Calendar, FileText, UserPlus } from 'lucide-react';

const StaffDashboard = () => {
  const { user } = useAuth();

  const stats = [
    {
      title: 'Patients Today',
      value: '12',
      icon: Users,
      color: 'blue'
    },
    {
      title: 'Appointments',
      value: '18',
      icon: Calendar,
      color: 'green'
    },
    {
      title: 'Pending Tasks',
      value: '5',
      icon: FileText,
      color: 'orange'
    }
  ];

  return (
    <div style={{ padding: '2rem 0' }}>
      <div className="container">
        <div style={{ marginBottom: '2rem' }}>
          <h1 style={{
            fontSize: '1.875rem',
            fontWeight: 'bold',
            color: '#1e293b',
            marginBottom: '0.5rem'
          }}>
            Staff Dashboard
          </h1>
          <p style={{ color: '#64748b' }}>
            Welcome, {user?.firstName}! Here's your daily overview.
          </p>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
          gap: '1.5rem',
          marginBottom: '2rem'
        }}>
          {stats.map((stat, index) => (
            <div key={index} className="card">
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}>
                <div>
                  <p style={{
                    color: '#64748b',
                    fontSize: '0.875rem',
                    marginBottom: '0.5rem'
                  }}>
                    {stat.title}
                  </p>
                  <p style={{
                    fontSize: '1.5rem',
                    fontWeight: 'bold',
                    color: '#1e293b'
                  }}>
                    {stat.value}
                  </p>
                </div>
                <div style={{
                  width: '3rem',
                  height: '3rem',
                  borderRadius: '0.75rem',
                  backgroundColor: `var(--${stat.color}-color)`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'white'
                }}>
                  <stat.icon size={20} />
                </div>
              </div>
            </div>
          ))}
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: '2fr 1fr',
          gap: '1.5rem'
        }}>
          <div className="card">
            <h3 style={{
              fontSize: '1.25rem',
              fontWeight: '600',
              marginBottom: '1rem',
              color: '#1e293b'
            }}>
              Today's Tasks
            </h3>
            <div style={{ color: '#64748b' }}>
              <p>No pending tasks for today.</p>
            </div>
          </div>

          <div className="card">
            <h3 style={{
              fontSize: '1.25rem',
              fontWeight: '600',
              marginBottom: '1rem',
              color: '#1e293b'
            }}>
              Quick Actions
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <button className="btn btn-primary" style={{ width: '100%' }}>
                Register Patient
              </button>
              <button className="btn btn-outline" style={{ width: '100%' }}>
                Schedule Appointment
              </button>
              <button className="btn btn-outline" style={{ width: '100%' }}>
                Billing
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StaffDashboard;