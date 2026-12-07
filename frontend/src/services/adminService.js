import api from './api';

export const adminService = {
  getDashboard: async () => {
    const { data } = await api.get('/admin/dashboard');
    return data;
  },
  getUsers: async (params = {}) => {
    const { data } = await api.get('/admin/users', { params });
    return data;
  },
  createUser: async (payload) => {
    const { data } = await api.post('/admin/users', payload);
    return data;
  },
  updateUser: async (id, payload) => {
    const { data } = await api.put(`/admin/users/${id}`, payload);
    return data;
  },
  deleteUser: async (id) => {
    const { data } = await api.delete(`/admin/users/${id}`);
    return data;
  },
  getRequests: async (params = {}) => {
    const { data } = await api.get('/admin/requests', { params });
    return data;
  },
  getRequestById: async (id) => {
    const { data } = await api.get(`/admin/requests/${id}`);
    return data;
  },
  getRecords: async () => {
    const { data } = await api.get('/admin/records');
    return data;
  },
  getStatistics: async () => {
    const { data } = await api.get('/admin/statistics');
    return data;
  },
};
