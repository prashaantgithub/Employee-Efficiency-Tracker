import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  registerCompany: (data) => api.post('/auth/register-company', data),
  getCurrentUser: () => api.get('/auth/me'),
};

export const adminAPI = {
  getCompanyStats: () => api.get('/admin/stats'),
  getTeams: () => api.get('/admin/teams'),
  createTeam: (data) => api.post('/admin/teams', data),
  getEmployees: () => api.get('/admin/employees'),
  addEmployee: (data) => api.post('/admin/employees', data),
  getCompanySettings: () => api.get('/admin/settings'),
  updateCompanySettings: (data) => api.put('/admin/settings', data),
};

export const teamAPI = {
  getTeamStats: (id) => api.get(`/teams/${id}/stats`),
  updateTeam: (id, data) => api.put(`/admin/teams/${id}`, data),
  getTeamMembers: (id) => api.get(`/teams/${id}/members`),
  getTeamLeaveRequests: (id) => api.get(`/teams/${id}/leaves`),
  approveLeave: (leaveId, status) => api.post(`/teams/leaves/${leaveId}/approve?status=${status}`),
  addTeamMembers: (id, data) => api.post(`/admin/teams/${id}/members`, data),
  removeTeamMember: (teamId, userId) => api.delete(`/admin/teams/${teamId}/members/${userId}`),
};

export const employeeAPI = {
  getStats: () => api.get('/employee/stats'),
  getLeaves: () => api.get('/employee/leaves'),
  applyLeave: (data) => api.post('/employee/leaves', data),
  getSettings: () => api.get('/employee/settings'),
};

export default api;