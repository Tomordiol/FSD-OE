import api from './api';

export const citizenService = {
  getProfile: async () => {
    const { data } = await api.get('/citizens/profile');
    return data;
  },
  updateProfile: async (payload) => {
    const { data } = await api.put('/citizens/profile', payload);
    return data;
  },
  getRequests: async (params = {}) => {
    const { data } = await api.get('/citizens/requests', { params });
    return data;
  },
  getRequestById: async (id) => {
    const { data } = await api.get(`/citizens/requests/${id}`);
    return data;
  },
  createRequest: async (payload) => {
    const { data } = await api.post('/citizens/requests', payload);
    return data;
  },
  cancelRequest: async (id, remarks = '') => {
    const { data } = await api.put(`/citizens/requests/${id}/cancel`, { remarks });
    return data;
  },
};
