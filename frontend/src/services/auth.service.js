import api from './api';

export const authService = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
  changePassword: (data) => api.put('/auth/password', data),
};

export const providerService = {
  getProfile: () => api.get('/providers/profile'),
  updateProfile: (data) => api.put('/providers/profile', data),
  getDashboard: () => api.get('/providers/dashboard'),
};

export const applicationService = {
  getMyApplication: () => api.get('/applications/me'),
  saveDraft: () => api.post('/applications/draft'),
  submit: () => api.post('/applications/submit'),
};

export const categoryService = {
  getAll: () => api.get('/categories'),
  create: (data) => api.post('/categories', data),
  update: (id, data) => api.put(`/categories/${id}`, data),
  delete: (id) => api.delete(`/categories/${id}`),
  hardDelete: (id) => api.delete(`/categories/${id}/hard`),
};

export const documentService = {
  getAll: () => api.get('/documents'),
  upload: (formData, onProgress) =>
    api.post('/documents/upload', formData, {
      onUploadProgress: (e) => {
        if (onProgress && e.total) {
          onProgress(Math.round((e.loaded * 100) / e.total));
        }
      },
    }),
  delete: (id) => api.delete(`/documents/${id}`),
  getFile: (filename) => api.get(`/documents/files/${filename}`, { responseType: 'blob' }),
};

export const adminService = {
  getStats: () => api.get('/admin/dashboard/stats'),
  getProviders: (params) => api.get('/admin/providers', { params }),
  getProvider: (id) => api.get(`/admin/providers/${id}`),
  getApplications: (params) => api.get('/admin/applications', { params }),
  getDocuments: (params) => api.get('/admin/documents', { params }),
  approveApplication: (id) => api.patch(`/admin/applications/${id}/approve`),
  rejectApplication: (id, data) => api.patch(`/admin/applications/${id}/reject`, data),
};

export const customerService = {
  searchProviders: (params) => api.get('/customer/providers', { params }),
  getProviderDetails: (id) => api.get(`/customer/providers/${id}`),
};

export const bookingService = {
  create: (data) => api.post('/bookings', data),
  getMyBookings: (params) => api.get('/bookings', { params }),
  updateStatus: (id, status) => api.patch(`/bookings/${id}/status`, { status }),
};
