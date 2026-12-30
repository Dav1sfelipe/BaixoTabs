import { api, unwrap } from './api.js';

export const login = (body) => unwrap(api.post('/auth/login', body));
export const register = (body) => unwrap(api.post('/auth/register', body));
export const logout = () => api.post('/auth/logout');
export const getMe = () => unwrap(api.get('/auth/me'));
export const updateProfile = (body) => unwrap(api.patch('/auth/me', body));
export const changePassword = (body) => api.put('/auth/me/password', body);
export const forgotPassword = (body) => unwrap(api.post('/auth/forgot-password', body));
export const resetPassword = (body) => api.post('/auth/reset-password', body);
