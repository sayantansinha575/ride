import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_URL = 'https://api.vegam.app/api';
const API = axios.create({ baseURL: API_URL });

API.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('vegam_captain_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const verifyCaptainOtp   = (data) => API.post('/auth/captain/verify-otp', data);
export const getCapProfile      = ()     => API.get('/captains/profile');
export const updateCapProfile   = (data) => API.put('/captains/profile', data);
export const uploadDocuments    = (data) => API.post('/captains/documents', data, { headers: { 'Content-Type': 'multipart/form-data' } });
export const addVehicle         = (data) => API.post('/captains/vehicle', data);
export const updateLocation     = (data) => API.put('/captains/location', data);
export const toggleOnline       = ()     => API.put('/captains/toggle-online');
export const getEarnings        = (p)    => API.get('/captains/earnings', { params: p });
export const getCapRides        = (p)    => API.get('/captains/rides', { params: p });
export const acceptRide         = (id)   => API.put(`/rides/${id}/accept`);
export const captainArrived     = (id)   => API.put(`/rides/${id}/arrived`);
export const startRide          = (id, data) => API.put(`/rides/${id}/start`, data);
export const completeRide       = (id, data) => API.put(`/rides/${id}/complete`, data);
export const cancelRide         = (id, data) => API.put(`/rides/${id}/cancel`, data);
export const createTicket       = (data) => API.post('/support/captain/ticket', data);
export const getTickets         = ()     => API.get('/support/tickets');
export const getMessages        = (id)   => API.get(`/support/tickets/${id}/messages`);
export const sendMessage        = (id, d) => API.post(`/support/tickets/${id}/messages`, d);

export default API;
