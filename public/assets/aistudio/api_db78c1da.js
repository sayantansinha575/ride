import axios from 'axios';

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('vegam_admin_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// AUTH
export const adminLogin = (data) => API.post('/auth/admin/login', data);

// DASHBOARD
export const getDashboardStats = () => API.get('/admin/dashboard/stats');

// CUSTOMERS
export const getCustomers      = (params) => API.get('/admin/customers', { params });
export const getCustomerById   = (id)     => API.get(`/admin/customers/${id}`);
export const blockCustomer     = (id, data) => API.put(`/admin/customers/${id}/block`, data);
export const unblockCustomer   = (id)     => API.put(`/admin/customers/${id}/unblock`);

// CAPTAINS
export const getCaptains       = (params) => API.get('/admin/captains', { params });
export const getCaptainById    = (id)     => API.get(`/admin/captains/${id}`);
export const approveCaptain    = (id)     => API.put(`/admin/captains/${id}/approve`);
export const rejectCaptain     = (id, data) => API.put(`/admin/captains/${id}/reject`, data);
export const suspendCaptain    = (id, data) => API.put(`/admin/captains/${id}/suspend`, data);

// RIDES
export const getRides          = (params) => API.get('/admin/rides', { params });
export const cancelRideAdmin   = (id, data) => API.put(`/admin/rides/${id}/cancel`, data);

// SERVICES
export const getServicesAdmin  = ()       => API.get('/services');
export const createService     = (data)   => API.post('/admin/services', data);
export const updateService     = (id, data) => API.put(`/admin/services/${id}`, data);
export const toggleService     = (id)     => API.put(`/admin/services/${id}/toggle`);
export const deleteService     = (id)     => API.delete(`/admin/services/${id}`);
export const seedServices      = ()       => API.post('/admin/services/seed');

// ZONES
export const getZonesAdmin     = ()       => API.get('/zones');
export const createZone        = (data)   => API.post('/admin/zones', data);
export const updateZone        = (id, data) => API.put(`/admin/zones/${id}`, data);
export const toggleZone        = (id)     => API.put(`/admin/zones/${id}/toggle`);

// PAYMENTS
export const getPayments       = (params) => API.get('/admin/payments', { params });
export const refundPayment     = (id, data) => API.post(`/admin/payments/${id}/refund`, data);
export const getRevenueReport  = (params) => API.get('/admin/payments/revenue-report', { params });

// SUPPORT
export const getTickets        = (params) => API.get('/admin/support/tickets', { params });
export const getTicketById     = (id)     => API.get(`/admin/support/tickets/${id}`);
export const replyTicket       = (id, data) => API.post(`/admin/support/tickets/${id}/reply`, data);
export const resolveTicket     = (id, data) => API.put(`/admin/support/tickets/${id}/resolve`, data);
export const assignTicket      = (id, data) => API.put(`/admin/support/tickets/${id}/assign`, data);

// CMS
export const getAllCms         = ()       => API.get('/admin/cms');
export const updateCms        = (key, data) => API.put(`/admin/cms/${key}`, data);
export const bulkUpdateCms    = (data)   => API.post('/admin/cms/bulk', data);
export const seedCms          = ()       => API.post('/admin/cms/seed');
export const uploadCmsImage   = (data)   => API.post('/admin/cms/image', data, { headers: { 'Content-Type': 'multipart/form-data' } });

export default API;
