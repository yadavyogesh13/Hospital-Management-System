import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Users, Calendar, Stethoscope, Clock, User, FileText, Plus } from 'lucide-react';
import { appointmentService } from '../services/appointmentService';

const DoctorDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    todayAppointments: 0,
    totalPatients: 0,
    pendingConsultations: 0
  });
  const [todayAppointments, setTodayAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Fetch doctor's appointments
      const appointmentsResponse = await appointmentService.getDoctorAppointments();
      
      if (appointmentsResponse.success) {
        const appointments = appointmentsResponse.data;
        
        // Calculate today's appointments
        const today = new Date();
        const todayStart = new Date(today.setHours(0, 0, 0, 0));
        const todayEnd = new Date(today.setHours(23, 59, 59, 999));
        
        const todayApps = appointments.filter(appointment => {
          const appointmentDate = new Date(appointment.appointmentDate);
          return appointmentDate >= todayStart && 
                 appointmentDate <= todayEnd && 
                 appointment.status === 'scheduled';
        });

        // Calculate unique patients
        const uniquePatients = new Set(appointments.map(app => app.patientId)).size;

        // Calculate pending consultations (scheduled appointments)
        const pendingConsultations = appointments.filter(app => 
          app.status === 'scheduled'
        ).length;

        setStats({
          todayAppointments: todayApps.length,
          totalPatients: uniquePatients,
          pendingConsultations: pendingConsultations
        });

        setTodayAppointments(todayApps);
      }

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const statsData = [
    {
      title: 'Today\'s Appointments',
      value: stats.todayAppointments.toString(),
      icon: Calendar,
      color: 'blue',
      onClick: () => navigate('/appointments')
    },
    {
      title: 'Total Patients',
      value: stats.totalPatients.toString(),
      icon: Users,
      color: 'green',
      onClick: () => navigate('/patients')
    },
    {
      title: 'Pending Consultations',
      value: stats.pendingConsultations.toString(),
      icon: Clock,
      color: 'orange',
      onClick: () => navigate('/appointments')
    }
  ];

  const quickActions = [
    {
      title: 'View Appointments',
      icon: Calendar,
      description: 'Check all your appointments',
      onClick: () => navigate('/appointments'),
      color: 'primary'
    },
    {
      title: 'My Profile',
      icon: User,
      description: 'Update your professional profile',
      onClick: () => navigate('/doctor-profile'),
      color: 'outline'
    },
    {
      title: 'Patient Records',
      icon: FileText,
      description: 'Access patient medical records',
      onClick: () => navigate('/patient-records'),
      color: 'outline'
    }
  ];

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div style={{ padding: '2rem 0' }}>
        <div className="container">
          <div className="loading">Loading dashboard...</div>
        </div>
      </div>
    );
  }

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
            Doctor Dashboard
          </h1>
          <p style={{ color: '#64748b' }}>
            Welcome, Dr. {user?.lastName}! Here's your schedule overview.
          </p>
        </div>

        {/* Stats Cards */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
          gap: '1.5rem',
          marginBottom: '2rem'
        }}>
          {statsData.map((stat, index) => (
            <div 
              key={index} 
              className="card"
              style={{ 
                cursor: 'pointer',
                transition: 'transform 0.2s, box-shadow 0.2s'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.15)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = 'var(--shadow)';
              }}
              onClick={stat.onClick}
            >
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
          {/* Today's Schedule */}
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{
                fontSize: '1.25rem',
                fontWeight: '600',
                color: '#1e293b',
                margin: 0
              }}>
                Today's Schedule
              </h3>
              <span style={{
                fontSize: '0.875rem',
                color: '#64748b'
              }}>
                {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
              </span>
            </div>

            {todayAppointments.length === 0 ? (
              <div style={{ color: '#64748b', textAlign: 'center', padding: '2rem' }}>
                <Calendar size={48} style={{ margin: '0 auto 1rem', color: '#cbd5e1' }} />
                <p>No appointments scheduled for today.</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {todayAppointments.map((appointment) => (
                  <div
                    key={appointment.id}
                    style={{
                      padding: '1rem',
                      border: '1px solid var(--border-color)',
                      borderRadius: '0.5rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '1rem',
                      transition: 'all 0.2s'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = '#f8fafc';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = 'white';
                    }}
                  >
                    <div style={{
                      width: '3rem',
                      height: '3rem',
                      borderRadius: '0.5rem',
                      backgroundColor: '#dbeafe',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#2563eb',
                      flexShrink: 0
                    }}>
                      <Clock size={20} />
                    </div>
                    <div style={{ flex: 1 }}>
                      <p style={{ fontWeight: '500', color: '#1e293b', margin: 0 }}>
                        {appointment.Patient?.User?.firstName} {appointment.Patient?.User?.lastName}
                      </p>
                      <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.875rem', color: '#64748b' }}>
                        {formatTime(appointment.appointmentDate)} • {appointment.duration} mins
                      </p>
                      {appointment.reason && (
                        <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.75rem', color: '#64748b' }}>
                          Reason: {appointment.reason}
                        </p>
                      )}
                    </div>
                    <div style={{
                      padding: '0.25rem 0.75rem',
                      borderRadius: '1rem',
                      fontSize: '0.75rem',
                      fontWeight: '500',
                      backgroundColor: 'var(--blue-color)',
                      color: 'white'
                    }}>
                      {appointment.type.replace('_', ' ').toUpperCase()}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick Actions */}
          <div className="card">
            <h3 style={{
              fontSize: '1.25rem',
              fontWeight: '600',
              marginBottom: '1rem',
              color: '#1e293b'
            }}>
              Quick Actions
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {quickActions.map((action, index) => (
                <button 
                  key={index}
                  className={`btn btn-${action.color}`}
                  style={{ 
                    width: '100%',
                    justifyContent: 'flex-start',
                    padding: '0.75rem 1rem',
                    textAlign: 'left'
                  }}
                  onClick={action.onClick}
                >
                  <action.icon size={16} style={{ marginRight: '0.5rem' }} />
                  {action.title}
                </button>
              ))}
            </div>

            {/* Upcoming Appointments Preview */}
            <div style={{ marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '1px solid var(--border-color)' }}>
              <h4 style={{
                fontSize: '1rem',
                fontWeight: '600',
                marginBottom: '0.75rem',
                color: '#1e293b'
              }}>
                Upcoming
              </h4>
              {todayAppointments.slice(0, 3).map((appointment) => (
                <div
                  key={appointment.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    padding: '0.5rem 0',
                    fontSize: '0.875rem'
                  }}
                >
                  <Clock size={14} style={{ color: '#64748b', flexShrink: 0 }} />
                  <span style={{ color: '#64748b', flex: 1 }}>
                    {formatTime(appointment.appointmentDate)}
                  </span>
                  <span style={{ 
                    color: '#1e293b', 
                    fontWeight: '500',
                    fontSize: '0.75rem'
                  }}>
                    {appointment.Patient?.User?.firstName}
                  </span>
                </div>
              ))}
              {todayAppointments.length === 0 && (
                <p style={{ color: '#64748b', fontSize: '0.875rem', margin: 0 }}>
                  No upcoming appointments
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorDashboard;