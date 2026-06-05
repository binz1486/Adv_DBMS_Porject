import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

export const intelligenceApi = {
  // Status check
  getStatus: () => api.get('/status'),
  
  // Intelligence Domains
  getLocations: () => api.get('/locations'),
  getAirQuality: () => api.get('/air-quality'),
  getAQILatest: () => api.get('/aqi-latest'),
  getWeather: () => api.get('/weather'),
  getPollutants: () => api.get('/pollutants'),
  getDisasters: () => api.get('/disasters'),
  getEmissions: () => api.get('/emissions'),
  
  // Individual resource
  getLocationById: (id) => api.get(`/locations/${id}`),

  // SQL Execution
  executeQuery: async (query) => {
    const response = await api.post('/query', { query });
    return response.data;
  },

  // Security Operations
  getSecurityLogs: async (email) => {
    const response = await api.get('/security/logs', { params: { email } });
    return response.data;
  },
  addSecurityLog: async (logData) => {
    const response = await api.post('/security/log', logData);
    return response.data;
  },
  enrollPasskey: async (email, credentialId) => {
    const response = await api.post('/security/enroll', { email, credentialId });
    return response.data;
  },
  checkPasskeyStatus: async (email) => {
    const response = await api.get(`/security/status/${email}`);
    return response.data;
  },
  login: async (email, password) => {
    const response = await api.post('/login', { email, password });
    return response.data;
  },
  changePassword: async (email, newPassword) => {
    const response = await api.post('/security/change-password', { email, newPassword });
    return response.data;
  },
  revokePasskey: async (email) => {
    const response = await api.delete(`/security/delete/${email}`);
    return response.data;
  }
};

export default api;
