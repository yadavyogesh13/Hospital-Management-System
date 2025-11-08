import api from './api';

export const doctorService = {
  async getDoctors() {
    const response = await api.get('/api/doctors/available');
    return response.data;
  },

  async getAllDoctors() {
    const response = await api.get('/api/doctors');
    return response.data;
  }
};