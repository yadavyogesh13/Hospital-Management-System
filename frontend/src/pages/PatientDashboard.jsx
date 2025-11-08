import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Calendar, Heart, FileText, User, Plus, Clock } from 'lucide-react';
import { appointmentService } from '../services/appointmentService';
import { medicalRecordService } from '../services/medicalRecordService';
import { prescriptionService } from '../services/prescriptionService';

const PatientDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    upcomingAppointments: 0,
    medicalRecords: 0,
    prescriptions: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Fetch appointments
      const appointmentsResponse = await appointmentService.getMyAppointments();
      let upcomingCount = 0;
      
      if (appointmentsResponse.success) {
        const now = new Date();
        upcomingCount = appointmentsResponse.data.filter(appointment => {
          const appointmentDate = new Date(appointment.appointmentDate);
          return appointmentDate > now && appointment.status === 'scheduled';
        }).length;
      }

      // For now, use mock data for medical records and prescriptions
      // We'll replace these with real API calls when we build those modules
      const medicalRecordsCount = 0; // Will fetch from medicalRecordService later
      const prescriptionsCount = 0; // Will fetch from prescriptionService later

      setStats({
        upcomingAppointments: upcomingCount,
        medicalRecords: medicalRecordsCount,
        prescriptions: prescriptionsCount
      });

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const dashboardStats = [
    {
      title: 'Upcoming Appointments',
      value: stats.upcomingAppointments.toString(),
      icon: Calendar,
      color: 'blue',
      onClick: () => navigate('/appointments')
    },
    {
      title: 'Medical Records',
      value: stats.medicalRecords.toString(),
      icon: FileText,
      color: 'green',
      onClick: () => navigate('/medical-records')
    },
    {
      title: 'Prescriptions',
      value: stats.prescriptions.toString(),
      icon: Heart,
      color: 'orange',
      onClick: () => navigate('/prescriptions')
    }
  ];

  const quickActions = [
    {
      title: 'Book Appointment',
      icon: Plus,
      description: 'Schedule a new appointment with a doctor',
      onClick: () => navigate('/book-appointment'),
      color: 'primary'
    },
    {
      title: 'View Appointments',
      icon: Clock,
      description: 'Check your upcoming appointments',
      onClick: () => navigate('/appointments'),
      color: 'outline'
    },
    {
      title: 'Medical History',
      icon: FileText,
      description: 'View your medical records and history',
      onClick: () => navigate('/medical-records'),
      color: 'outline'
    }
  ];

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
            Patient Dashboard
          </h1>
          <p style={{ color: '#64748b' }}>
            Welcome back, {user?.firstName || user?.email}! Here's your medical overview.
          </p>
        </div>

        {/* Stats Cards */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
          gap: '1.5rem',
          marginBottom: '2rem'
        }}>
          {dashboardStats.map((stat, index) => (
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
          {/* Recent Appointments */}
          <div className="card">
            <h3 style={{
              fontSize: '1.25rem',
              fontWeight: '600',
              marginBottom: '1rem',
              color: '#1e293b'
            }}>
              Recent Appointments
            </h3>
            <RecentAppointmentsList />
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
                    padding: '0.75rem 1rem'
                  }}
                  onClick={action.onClick}
                >
                  <action.icon size={16} style={{ marginRight: '0.5rem' }} />
                  {action.title}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Component for recent appointments list
const RecentAppointmentsList = () => {
  const [recentAppointments, setRecentAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRecentAppointments();
  }, []);

  const fetchRecentAppointments = async () => {
    try {
      const response = await appointmentService.getMyAppointments();
      if (response.success) {
        // Get last 3 appointments, sorted by most recent
        const recent = response.data
          .sort((a, b) => new Date(b.appointmentDate) - new Date(a.appointmentDate))
          .slice(0, 3);
        setRecentAppointments(recent);
      }
    } catch (error) {
      console.error('Error fetching recent appointments:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return <div style={{ color: '#64748b' }}>Loading appointments...</div>;
  }

  if (recentAppointments.length === 0) {
    return (
      <div style={{ color: '#64748b', textAlign: 'center', padding: '1rem' }}>
        <p>No appointments yet.</p>
        <button 
          className="btn btn-primary"
          style={{ marginTop: '0.5rem' }}
          onClick={() => window.location.href = '/book-appointment'}
        >
          Book Your First Appointment
        </button>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      {recentAppointments.map((appointment) => (
        <div
          key={appointment.id}
          style={{
            padding: '1rem',
            border: '1px solid var(--border-color)',
            borderRadius: '0.5rem',
            display: 'flex',
            alignItems: 'center',
            gap: '1rem'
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
            <Calendar size={20} />
          </div>
          <div style={{ flex: 1 }}>
            <p style={{ fontWeight: '500', color: '#1e293b', margin: 0 }}>
              Dr. {appointment.Doctor?.firstName} {appointment.Doctor?.lastName}
            </p>
            <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.875rem', color: '#64748b' }}>
              {formatDate(appointment.appointmentDate)} at {formatTime(appointment.appointmentDate)}
            </p>
            <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.75rem', color: '#64748b' }}>
              Status: <span style={{ 
                color: appointment.status === 'scheduled' ? '#2563eb' : 
                       appointment.status === 'completed' ? '#059669' : '#dc2626'
              }}>
                {appointment.status.charAt(0).toUpperCase() + appointment.status.slice(1)}
              </span>
            </p>
          </div>
        </div>
      ))}
    </div>
  );
};

export default PatientDashboard;