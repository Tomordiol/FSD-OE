import api from './api';

export const centreService = {
  getCentres: async (params = {}) => {
    const { data } = await api.get('/centres', { params });
    return data;
  },
  getCentreById: async (id) => {
    const { data } = await api.get(`/centres/${id}`);
    return data;
  },
  createCentre: async (payload) => {
    const { data } = await api.post('/centres', payload);
    return data;
  },
  updateCentre: async (id, payload) => {
    const { data } = await api.put(`/centres/${id}`, payload);
    return data;
  },
  deleteCentre: async (id, mode = 'auto') => {
    const { data } = await api.delete(`/centres/${id}`, {
      params: mode === 'deactivate' ? { mode: 'deactivate' } : {},
    });
    return data;
  },
};
