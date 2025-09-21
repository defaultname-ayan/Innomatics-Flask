// src/api/resumeApi.js
import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
});

// Response interceptor
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    console.error('API Error:', error);
    if (error.response?.data?.message) {
      throw new Error(error.response.data.message);
    }
    throw new Error(error.message || 'Network error occurred');
  }
);

export const healthCheck = async () => {
  return await api.get('/health');
};

export const testComponents = async () => {
  return await api.get('/test');
};

export const uploadResume = async (file) => {
  const formData = new FormData();
  formData.append('file', file);
  
  const response = await axios.post(`${API_BASE_URL}/upload-resume`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    timeout: 30000
  });
  
  return response.data;
};

export const evaluateResume = async (fileId, jobDescription) => {
  return await api.post('/evaluate', {
    file_id: fileId,
    job_description: jobDescription
  });
};

export const getHistory = async (page = 1, limit = 10) => {
  return await api.get(`/history?page=${page}&limit=${limit}`);
};

export const getStatistics = async () => {
  return await api.get('/statistics');
};
