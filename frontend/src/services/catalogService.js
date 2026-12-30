import { api, unwrap, unwrapList } from './api.js';

export const getSongs = (params, signal) => unwrapList(api.get('/songs', { params, signal }));
export const getSong = (slug, semitones = 0, signal) => unwrap(api.get(`/songs/${slug}`, { params: semitones ? { semitones } : {}, signal }));
export const registerView = (slug) => api.post(`/songs/${slug}/views`);
export const getArtists = (params, signal) => unwrapList(api.get('/artists', { params, signal }));
export const getArtist = (slug, signal) => unwrap(api.get(`/artists/${slug}`, { signal }));
export const getGenres = (signal) => unwrap(api.get('/genres', { signal }));
export const search = (params, signal) => unwrapList(api.get('/search', { params, signal }));

export const getFavorites = () => unwrap(api.get('/favorites'));
export const addFavorite = (songId) => api.put(`/favorites/${songId}`);
export const removeFavorite = (songId) => api.delete(`/favorites/${songId}`);
