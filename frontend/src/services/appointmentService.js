import api from './api';

export const appointmentService = {
  // Book new appointment
  async bookAppointment(appointmentData) {
    const response = await api.post('/api/appointments', appointmentData);
    return response.data;
  },

  // Get patient's appointments
  async getMyAppointments() {
    const response = await api.get('/api/appointments/my-appointments');
    return response.data;
  },

  // Get doctor's appointments
  async getDoctorAppointments() {
    const response = await api.get('/api/appointments/doctor-appointments');
    return response.data;
  },

  // Get all appointments (admin/staff)
  async getAllAppointments() {
    const response = await api.get('/api/appointments');
    return response.data;
  },

  // Update appointment status
  async updateAppointmentStatus(appointmentId, status) {
    const response = await api.patch(`/api/appointments/${appointmentId}/status`, { status });
    return response.data;
  },

  // Cancel appointment
  async cancelAppointment(appointmentId) {
    const response = await api.delete(`/api/appointments/${appointmentId}/cancel`);
    return response.data;
  }
};