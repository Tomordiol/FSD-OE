import api from './api';

export const staffService = {
  getRequests: async (params = {}) => {
    const { data } = await api.get('/staff/requests', { params });
    return data;
  },
  getRequestById: async (id) => {
    const { data } = await api.get(`/staff/requests/${id}`);
    return data;
  },
  acceptRequest: async (id, remarks = '') => {
    const { data } = await api.put(`/staff/requests/${id}/accept`, { remarks });
    return data;
  },
  rejectRequest: async (id, remarks) => {
    const { data } = await api.put(`/staff/requests/${id}/reject`, { remarks });
    return data;
  },
  updateRequestStatus: async (id, status, remarks = '') => {
    const { data } = await api.put(`/staff/requests/${id}/status`, { status, remarks });
    return data;
  },
  getRecords: async () => {
    const { data } = await api.get('/staff/records');
    return data;
  },
};
