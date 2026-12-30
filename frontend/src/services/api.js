import axios from 'axios';

const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
const TOKEN_KEY = 'baixotabs.token';

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY)
};

let onSessionExpired = () => {};
export const setSessionExpiredHandler = (handler) => {
  onSessionExpired = handler;
};

export const api = axios.create({ baseURL: `${API_URL}/api/v1`, timeout: 20000 });

api.interceptors.request.use((config) => {
  const token = tokenStore.get();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

/** Todo erro chega as telas com "message" pronta para exibir e "fields" por campo. */
api.interceptors.response.use(undefined, (error) => {
  if (axios.isCancel(error)) return Promise.reject(error);
  const details = error.response?.data?.error;
  error.status = error.response?.status;
  error.fields = details?.fields;
  error.message = details?.message || (error.response ? 'Algo deu errado. Tente novamente.' : 'Sem conexão com o servidor. Tente novamente.');
  if (error.status === 401 && error.config?.headers?.Authorization && tokenStore.get()) onSessionExpired();
  return Promise.reject(error);
});

/** Imagens vem da API com caminho relativo. */
export const mediaUrl = (path) => (path ? `${API_URL}${path}` : null);

export const unwrap = (promise) => promise.then((response) => response.data?.data);
export const unwrapList = (promise) => promise.then(({ data }) => ({ items: data.data, meta: data.meta }));
