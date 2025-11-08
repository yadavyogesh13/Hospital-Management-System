import api from './api';

export const doctorProfileService = {
  // Get doctor's own profile
  async getMyProfile() {
    const response = await api.get('/api/doctor-profiles/my-profile');
    return response.data;
  },

  // Update doctor profile
  async updateProfile(profileData) {
    const response = await api.put('/api/doctor-profiles/my-profile', profileData);
    return response.data;
  },

  // Get all doctors (for patients to view)
  async getAllDoctors() {
    const response = await api.get('/api/doctor-profiles');
    return response.data;
  },

  // Get specific doctor by ID
  async getDoctorById(doctorId) {
    const response = await api.get(`/api/doctor-profiles/${doctorId}`);
    return response.data;
  }
};