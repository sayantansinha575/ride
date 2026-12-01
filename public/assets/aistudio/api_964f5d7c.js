import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_URL = 'https://api.vegam.app/api'; // Change to your Hostinger domain

const API = axios.create({ baseURL: API_URL });

API.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('vegam_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// AUTH
export const verifyOtp       = (data) => API.post('/auth/user/verify-otp', data);

// PROFILE
export const getProfile      = ()     => API.get('/users/profile');
export const updateProfile   = (data) => API.put('/users/profile', data);
export const getWallet       = ()     => API.get('/users/wallet');
export const getNotifs       = ()     => API.get('/users/notifications');

// SERVICES
export const getServices     = ()     => API.get('/services');
export const getZones        = ()     => API.get('/zones');

// RIDES
export const estimateFare    = (data) => API.post('/rides/estimate', data);
export const bookRide        = (data) => API.post('/rides/book', data);
export const getRideHistory  = (page) => API.get('/rides/history', { params: { page } });
export const cancelRide      = (id, data) => API.put(`/rides/${id}/cancel`, data);

// PAYMENTS
export const createRazorpayOrder = (data) => API.post('/payments/razorpay/create-order', data);
export const verifyRazorpay      = (data) => API.post('/payments/razorpay/verify', data);
export const payWallet           = (data) => API.post('/payments/wallet/pay', data);
export const addWalletMoney      = (data) => API.post('/payments/wallet/add', data);

// SUPPORT
export const createTicket    = (data) => API.post('/support/ticket', data);
export const getTickets      = ()     => API.get('/support/tickets');
export const getMessages     = (id)   => API.get(`/support/tickets/${id}/messages`);
export const sendMessage     = (id, data) => API.post(`/support/tickets/${id}/messages`, data);

// CHATBOT
export const chatbotMessage  = (data) => API.post('/chatbot/message', data);
export const escalateToAgent = (data) => API.post('/chatbot/escalate', data);

// CMS
export const getCms          = (section) => API.get('/cms', { params: { section } });

export default API;
