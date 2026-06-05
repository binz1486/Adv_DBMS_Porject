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
  executeQuery: (query) => api.post('/query', { query })
};

export default api;
