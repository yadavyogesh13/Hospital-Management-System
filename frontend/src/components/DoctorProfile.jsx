import React, { useState, useEffect } from 'react';
import { useToast } from '../contexts/ToastContext';
import { doctorProfileService } from '../services/doctorProfileService';
import { User, Stethoscope, Building, Award, DollarSign, FileText } from 'lucide-react';

const DoctorProfile = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({});
  const { addToast } = useToast();

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const response = await doctorProfileService.getMyProfile();
      if (response.success) {
        setProfile(response.data);
        setFormData(response.data);
      }
    } catch (error) {
      console.error('Error loading profile:', error);
      addToast('Failed to load profile', 'error');
    } finally {
      setLoading(false);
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
    try {
      const response = await doctorProfileService.updateProfile(formData);
      if (response.success) {
        setProfile(response.data);
        setEditing(false);
        addToast('Profile updated successfully', 'success');
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      addToast('Failed to update profile', 'error');
    }
  };

  if (loading) {
    return <div className="loading">Loading profile...</div>;
  }

  if (!profile) {
    return <div>Profile not found</div>;
  }

  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h2 style={{
          fontSize: '1.5rem',
          fontWeight: 'bold',
          color: '#1e293b',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem'
        }}>
          <User size={24} />
          Doctor Profile
        </h2>
        
        <button
          className={`btn ${editing ? 'btn-outline' : 'btn-primary'}`}
          onClick={() => setEditing(!editing)}
        >
          {editing ? 'Cancel Edit' : 'Edit Profile'}
        </button>
      </div>

      {!editing ? (
        // View Mode
        <div style={{ display: 'grid', gap: '1.5rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem' }}>
            <ProfileField 
              icon={User}
              label="Name"
              value={`Dr. ${profile.User.firstName} ${profile.User.lastName}`}
            />
            <ProfileField 
              icon={Stethoscope}
              label="Specialization"
              value={profile.specialization}
            />
            <ProfileField 
              icon={Building}
              label="Department"
              value={profile.department}
            />
            <ProfileField 
              icon={DollarSign}
              label="Consultation Fee"
              value={`$${profile.consultationFee || '0'}`}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem' }}>
            <ProfileField 
              icon={Award}
              label="Experience"
              value={`${profile.experienceYears || 0} years`}
            />
            <ProfileField 
              icon={Award}
              label="Qualification"
              value={profile.qualification || 'Not specified'}
            />
          </div>

          {profile.bio && (
            <ProfileField 
              icon={FileText}
              label="Bio"
              value={profile.bio}
              fullWidth
            />
          )}
        </div>
      ) : (
        // Edit Mode
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
            <div className="form-group">
              <label className="form-label">
                <Stethoscope size={16} style={{ marginRight: '0.5rem' }} />
                Specialization *
              </label>
              <input
                type="text"
                name="specialization"
                value={formData.specialization || ''}
                onChange={handleChange}
                className="form-input"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">
                <Building size={16} style={{ marginRight: '0.5rem' }} />
                Department *
              </label>
              <input
                type="text"
                name="department"
                value={formData.department || ''}
                onChange={handleChange}
                className="form-input"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">
                <DollarSign size={16} style={{ marginRight: '0.5rem' }} />
                Consultation Fee
              </label>
              <input
                type="number"
                name="consultationFee"
                value={formData.consultationFee || ''}
                onChange={handleChange}
                className="form-input"
                min="0"
                step="0.01"
              />
            </div>

            <div className="form-group">
              <label className="form-label">
                <Award size={16} style={{ marginRight: '0.5rem' }} />
                Experience (Years)
              </label>
              <input
                type="number"
                name="experienceYears"
                value={formData.experienceYears || ''}
                onChange={handleChange}
                className="form-input"
                min="0"
              />
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: '1.5rem' }}>
            <label className="form-label">
              <Award size={16} style={{ marginRight: '0.5rem' }} />
              Qualification
            </label>
            <input
              type="text"
              name="qualification"
              value={formData.qualification || ''}
              onChange={handleChange}
              className="form-input"
              placeholder="MD, MBBS, etc."
            />
          </div>

          <div className="form-group" style={{ marginBottom: '1.5rem' }}>
            <label className="form-label">
              <FileText size={16} style={{ marginRight: '0.5rem' }} />
              Bio
            </label>
            <textarea
              name="bio"
              value={formData.bio || ''}
              onChange={handleChange}
              className="form-input"
              rows="4"
              placeholder="Tell patients about your experience and expertise..."
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
          >
            Save Changes
          </button>
        </form>
      )}
    </div>
  );
};

// Reusable profile field component
const ProfileField = ({ icon: Icon, label, value, fullWidth = false }) => (
  <div style={{ 
    display: 'flex', 
    flexDirection: 'column',
    gridColumn: fullWidth ? '1 / -1' : 'auto'
  }}>
    <div style={{ display: 'flex', alignItems: 'center', marginBottom: '0.5rem' }}>
      <Icon size={16} style={{ marginRight: '0.5rem', color: '#64748b' }} />
      <span style={{ fontSize: '0.875rem', fontWeight: '500', color: '#64748b' }}>
        {label}
      </span>
    </div>
    <p style={{ 
      margin: 0, 
      color: '#1e293b',
      wordBreak: 'break-word'
    }}>
      {value}
    </p>
  </div>
);

export default DoctorProfile;