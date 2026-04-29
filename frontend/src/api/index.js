import axios from 'axios';

const API_BASE_URL = 'http://localhost:8003/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.response.use(
  (response) => {
    if (response.data.code === 200) {
      return response.data;
    }
    return Promise.reject(new Error(response.data.message || '请求失败'));
  },
  (error) => {
    return Promise.reject(error);
  }
);

export const projectApi = {
  getAll: () => api.get('/projects'),
  getActive: () => api.get('/projects/active'),
  getById: (id) => api.get(`/projects/${id}`),
  create: (data) => api.post('/projects', data),
  update: (id, data) => api.put(`/projects/${id}`, data),
  cancel: (id, reason) => api.post(`/projects/${id}/cancel`, { reason }),
  getAvailableFunds: (id) => api.get(`/projects/${id}/available-funds`),
};

export const donationApi = {
  getAll: () => api.get('/donations'),
  getById: (id) => api.get(`/donations/${id}`),
  getByProject: (projectId) => api.get(`/donations/project/${projectId}`),
  getByDonor: (email) => api.get(`/donations/donor/${email}`),
  create: (data) => api.post('/donations', data),
  pay: (id) => api.post(`/donations/${id}/pay`),
  requestInvoice: (id) => api.post(`/donations/${id}/invoice`),
};

export const invoiceApi = {
  getAll: () => api.get('/invoices'),
  getById: (id) => api.get(`/invoices/${id}`),
  getByDonation: (donationId) => api.get(`/invoices/donation/${donationId}`),
  getByStatus: (status) => api.get(`/invoices/status/${status}`),
  create: (data) => api.post('/invoices', data),
  approve: (id, processedBy) => api.post(`/invoices/${id}/approve`, { processedBy }),
  reject: (id, rejectReason, processedBy) => api.post(`/invoices/${id}/reject`, { rejectReason, processedBy }),
  issue: (id) => api.post(`/invoices/${id}/issue`),
};

export const grantApi = {
  getAll: () => api.get('/grant-requests'),
  getById: (id) => api.get(`/grant-requests/${id}`),
  getByProject: (projectId) => api.get(`/grant-requests/project/${projectId}`),
  create: (data) => api.post('/grant-requests', data),
  approve: (id, processedBy) => api.post(`/grant-requests/${id}/approve`, { processedBy }),
  reject: (id, rejectReason, processedBy) => api.post(`/grant-requests/${id}/reject`, { rejectReason, processedBy }),
  execute: (id) => api.post(`/grant-requests/${id}/execute`),
};

export const expenseApi = {
  getAll: () => api.get('/expenses'),
  getById: (id) => api.get(`/expenses/${id}`),
  getByProject: (projectId) => api.get(`/expenses/project/${projectId}`),
  getByStatus: (status) => api.get(`/expenses/status/${status}`),
  getOverdue: () => api.get('/expenses/overdue'),
  uploadVoucher: (id, voucherUrl) => api.post(`/expenses/${id}/upload-voucher`, { voucherUrl }),
  audit: (id, status, comment, auditor) => api.post(`/expenses/${id}/audit`, { status, comment, auditor }),
};

export const progressApi = {
  getAll: () => api.get('/progress'),
  getById: (id) => api.get(`/progress/${id}`),
  getByProject: (projectId) => api.get(`/progress/project/${projectId}`),
  create: (data) => api.post('/progress', data),
};

export const notificationApi = {
  getAll: () => api.get('/notifications'),
  getById: (id) => api.get(`/notifications/${id}`),
  getByDonor: (email) => api.get(`/notifications/donor/${email}`),
  create: (data) => api.post('/notifications', data),
  markAsRead: (id) => api.post(`/notifications/${id}/read`),
  markAllAsRead: (email) => api.post(`/notifications/donor/${email}/read-all`),
};

export const alertApi = {
  getAll: () => api.get('/audit-alerts'),
  getPending: () => api.get('/audit-alerts/pending'),
  getById: (id) => api.get(`/audit-alerts/${id}`),
  checkOverdue: () => api.post('/audit-alerts/check-overdue'),
  resolve: (id, resolution, resolvedBy) => api.post(`/audit-alerts/${id}/resolve`, { resolution, resolvedBy }),
  dismiss: (id, reason, dismissedBy) => api.post(`/audit-alerts/${id}/dismiss`, { reason, dismissedBy }),
};

export const reportApi = {
  getAll: () => api.get('/reports'),
  getById: (id) => api.get(`/reports/${id}`),
  getByProject: (projectId) => api.get(`/reports/project/${projectId}`),
  generate: (projectId, year, month) => api.post('/reports/generate', { projectId, year, month }),
};

export default api;
