import axios from 'axios';

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
});

// Attach token automatically
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('vegam_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ─── AUTH ─────────────────────────────────────
export const verifyUserOtp  = (data) => API.post('/auth/user/verify-otp', data);
export const verifyCapOtp   = (data) => API.post('/auth/captain/verify-otp', data);

// ─── CMS (public — loads homepage content) ────
export const getCmsSection  = (section) => API.get('/cms', { params: { section } });
export const getCmsKey      = (key)     => API.get(`/cms/${key}`);

// ─── SERVICES (public) ────────────────────────
export const getServices    = (zoneId)  => API.get('/services', { params: { zoneId } });
export const getServiceById = (id)      => API.get(`/services/${id}`);
export const getZones       = ()        => API.get('/zones');

// ─── CUSTOMER ─────────────────────────────────
export const getProfile     = ()        => API.get('/users/profile');
export const updateProfile  = (data)    => API.put('/users/profile', data);
export const getWallet      = ()        => API.get('/users/wallet');
export const getNotifs      = ()        => API.get('/users/notifications');
export const markNotifsRead = ()        => API.put('/users/notifications/read-all');

export const estimateFare   = (data)    => API.post('/rides/estimate', data);
export const bookRide       = (data)    => API.post('/rides/book', data);
export const getRideHistory = (page)    => API.get('/rides/history', { params: { page } });
export const cancelRide     = (id, data) => API.put(`/rides/${id}/cancel`, data);

export const createTicket   = (data)    => API.post('/support/ticket', data);
export const getTickets     = ()        => API.get('/support/tickets');
export const getMessages    = (ticketId) => API.get(`/support/tickets/${ticketId}/messages`);
export const sendMessage    = (ticketId, data) => API.post(`/support/tickets/${ticketId}/messages`, data);

export const submitContact  = (data)    => API.post('/support/contact', data);

export const createRazorpayOrder  = (data) => API.post('/payments/razorpay/create-order', data);
export const verifyRazorpay       = (data) => API.post('/payments/razorpay/verify', data);
export const payWallet            = (data) => API.post('/payments/wallet/pay', data);
export const addWalletMoney       = (data) => API.post('/payments/wallet/add', data);
export const verifyWalletAdd      = (data) => API.post('/payments/wallet/add/verify', data);

// ─── CAPTAIN ──────────────────────────────────
export const getCapProfile    = ()       => API.get('/captains/profile');
export const updateCapProfile = (data)   => API.put('/captains/profile', data);
export const uploadCapDocs    = (data)   => API.post('/captains/documents', data);
export const addVehicle       = (data)   => API.post('/captains/vehicle', data);
export const updateCapLoc     = (data)   => API.put('/captains/location', data);
export const toggleOnline     = ()       => API.put('/captains/toggle-online');
export const getCapEarnings   = (params) => API.get('/captains/earnings', { params });
export const getCapRides      = (params) => API.get('/captains/rides', { params });
export const acceptRide       = (id)     => API.put(`/rides/${id}/accept`);
export const arrivedRide      = (id)     => API.put(`/rides/${id}/arrived`);
export const startRide        = (id, data) => API.put(`/rides/${id}/start`, data);
export const completeRide     = (id, data) => API.put(`/rides/${id}/complete`, data);

export default API;
