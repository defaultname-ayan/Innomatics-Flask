// src/api/resumeApi.js - API SERVICE
import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor for logging
api.interceptors.request.use(
  (config) => {
    console.log(`API Request: ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    console.error('API Request Error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    console.error('API Response Error:', error);
    
    if (error.response?.data?.message) {
      throw new Error(error.response.data.message);
    } else if (error.message) {
      throw new Error(error.message);
    } else {
      throw new Error('Network error occurred');
    }
  }
);

// API Methods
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

export const batchEvaluate = async (fileIds, jobDescription) => {
  return await api.post('/batch-evaluate', {
    file_ids: fileIds,
    job_description: jobDescription
  });
};

export const getEvaluationHistory = async (page = 1, limit = 10) => {
  return await api.get(`/history?page=${page}&limit=${limit}`);
};

export const getStatistics = async () => {
  return await api.get('/statistics');
};

export const healthCheck = async () => {
  return await api.get('/health');
};
