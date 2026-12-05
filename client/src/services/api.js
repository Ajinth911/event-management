import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach JWT Bearer token to authenticated admin requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('eventvibe_admin_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Handle expired admin sessions cleanly
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && window.location.pathname.startsWith('/admin')) {
      localStorage.removeItem('eventvibe_admin_token');
      localStorage.removeItem('eventvibe_admin_user');
    }
    return Promise.reject(error);
  }
);

export const publicApi = {
  getLiveEvent: (slug) => api.get(slug ? `/public/event/${slug}` : '/public/event/live'),
  getTheme: () => api.get('/public/theme'),
  validateCoupon: (payload) => api.post('/public/coupons/validate', payload),
  getRegistrationByCode: (ticketCode) => api.get(`/public/registrations/${ticketCode}`),
  uploadAttendeeFile: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/public/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};

export const paymentApi = {
  createOrder: (payload) => api.post('/payment/create-order', payload),
  verifyPayment: (payload) => api.post('/payment/verify', payload),
  markFailed: (payload) => api.post('/payment/mark-failed', payload),
  refundRegistration: (registrationId, reason) =>
    api.post(`/payment/refund/${registrationId}`, { reason }),
};

export const authApi = {
  login: (credentials) => api.post('/auth/login', credentials),
  getMe: () => api.get('/auth/me'),
};

export const adminApi = {
  getDashboard: (days = 30) => api.get(`/admin/dashboard?days=${days}`),

  // Events
  listEvents: () => api.get('/admin/events'),
  createEvent: (payload) => api.post('/admin/events', payload),
  getEventEditor: (id) => api.get(`/admin/events/${id}/editor`),
  updateEvent: (id, payload) => api.put(`/admin/events/${id}`, payload),
  duplicateEvent: (id) => api.post(`/admin/events/${id}/duplicate`),
  setLiveEvent: (id) => api.patch(`/admin/events/${id}/set-live`),
  deleteEvent: (id) => api.delete(`/admin/events/${id}`),

  // Sections, Speakers, Schedule, Form Fields
  saveSections: (eventId, sections) => api.put(`/admin/events/${eventId}/sections`, { sections }),
  saveSpeaker: (eventId, speaker) => api.post(`/admin/events/${eventId}/speakers`, speaker),
  deleteSpeaker: (id) => api.delete(`/admin/speakers/${id}`),
  saveScheduleItem: (eventId, item) => api.post(`/admin/events/${eventId}/schedule`, item),
  deleteScheduleItem: (id) => api.delete(`/admin/schedule/${id}`),
  listFormFields: (eventId) => api.get(`/admin/events/${eventId}/form-fields`),
  saveFormFields: (eventId, fields) =>
    api.put(`/admin/events/${eventId}/form-fields`, { fields }),

  // Tickets
  listTickets: (eventId) => api.get('/admin/tickets', { params: eventId ? { eventId } : {} }),
  createTicket: (payload) => api.post('/admin/tickets', payload),
  updateTicket: (id, payload) => api.put(`/admin/tickets/${id}`, payload),
  deleteTicket: (id) => api.delete(`/admin/tickets/${id}`),

  // Coupons
  listCoupons: (eventId) => api.get('/admin/coupons', { params: eventId ? { eventId } : {} }),
  createCoupon: (payload) => api.post('/admin/coupons', payload),
  updateCoupon: (id, payload) => api.put(`/admin/coupons/${id}`, payload),
  deleteCoupon: (id) => api.delete(`/admin/coupons/${id}`),

  // Registrations & Check-in
  listRegistrations: (params) => api.get('/admin/registrations', { params }),
  resendTicketEmail: (id) => api.post(`/admin/registrations/${id}/resend-email`),
  exportRegistrationsCsv: (params) =>
    api.get('/admin/registrations/export', { params, responseType: 'blob' }),
  checkIn: (ticketCode) => api.post('/admin/checkin', { ticketCode }),

  // Settings & Uploads
  getSettings: () => api.get('/admin/settings'),
  updateSettings: (payload) => api.put('/admin/settings', payload),
  uploadImage: (file) => {
    const formData = new FormData();
    formData.append('image', file);
    return api.post('/admin/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};

export default api;

