import api from './api';

export const prescriptionService = {
  async getPatientPrescriptions(patientId) {
    // For now, return mock data since we haven't built prescriptions yet
    return {
      success: true,
      data: [] // Empty array for now
    };
  }
};