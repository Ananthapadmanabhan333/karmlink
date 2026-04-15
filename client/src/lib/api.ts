import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('karmlink_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('karmlink_token');
        localStorage.removeItem('karmlink_user');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  requestOTP: (phone: string) => api.post('/auth/request-otp', { phone }),
  verifyOTP: (phone: string, otp: string) => api.post('/auth/verify-otp', { phone, otp }),
};

export const workerAPI = {
  getWorkers: (params?: Record<string, any>) => api.get('/workers/worker-profile', { params }),
  getWorker: (id: string) => api.get(`/workers/${id}`),
  updateProfile: (data: any) => api.put('/workers/profile', data),
  getEarnings: (period?: string) => api.get('/workers/earnings/summary', { params: { period } }),
  getMyProfile: () => api.get('/workers/me'),
};

export const jobAPI = {
  createJob: (data: any) => api.post('/jobs', data),
  getJobs: (role: string, params?: Record<string, any>) => 
    api.get('/jobs', { params: { role, ...params } }),
  getJobRequests: (params?: Record<string, any>) => api.get('/jobs/requests', { params }),
  getJob: (id: string) => api.get(`/jobs/${id}`),
  updateJobStatus: (id: string, status: string, reason?: string) => 
    api.put(`/jobs/${id}/status`, { status, reason }),
  rateJob: (id: string, stars: number, feedback?: string) => 
    api.post(`/jobs/${id}/rate`, { stars, feedback }),
};

export const adminAPI = {
  getDashboard: () => api.get('/admin/dashboard'),
  getWorkers: (params?: Record<string, any>) => api.get('/admin/workers', { params }),
  updateWorker: (id: string, data: any) => api.put(`/admin/workers/${id}`, data),
  getJobs: (params?: Record<string, any>) => api.get('/admin/jobs', { params }),
  getAnalytics: (period?: string) => api.get('/admin/analytics', { params: { period } }),
};
