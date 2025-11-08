import api from './api';

export const departmentService = {
  async getDepartments() {
    const response = await api.get('/api/departments');
    return response.data;
  }
};