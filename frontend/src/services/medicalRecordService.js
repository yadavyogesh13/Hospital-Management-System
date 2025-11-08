import api from './api';

export const medicalRecordService = {
  async createMedicalRecord(recordData) {
    const response = await api.post('/api/medical-records', recordData);
    return response.data;
  },

  async getPatientRecords(patientId) {
    const response = await api.get(`/api/medical-records/patient/${patientId}`);
    return response.data;
  }
};