import { api, unwrap, unwrapList } from './api.js';

/** Operacoes padrao de um recurso administrativo. */
const resource = (path) => ({
  list: (params, signal) => unwrapList(api.get(path, { params, signal })),
  get: (id, signal) => unwrap(api.get(`${path}/${id}`, { signal })),
  save: (id, body) => unwrap(id ? api.put(`${path}/${id}`, body) : api.post(path, body)),
  remove: (id) => api.delete(`${path}/${id}`)
});

export const adminSongs = resource('/admin/songs');
export const adminArtists = {
  ...resource('/admin/artists'),
  associateSong: (id, songId) => api.post(`/admin/artists/${id}/songs`, { songId })
};
export const adminAlbums = resource('/admin/albums');
export const adminGenres = resource('/admin/genres');
export const adminUsers = {
  list: resource('/admin/users').list,
  update: (id, body) => unwrap(api.patch(`/admin/users/${id}`, body))
};
export const getStats = (days, signal) => unwrap(api.get('/admin/stats', { params: { days }, signal }));
export const previewTablature = (body, signal) => unwrap(api.post('/admin/tablatures/preview', body, { signal }));
export const uploadImage = (file) => {
  const form = new FormData();
  form.append('image', file);
  return unwrap(api.post('/admin/uploads', form));
};

/** Todas as paginas de uma listagem, para preencher campos de selecao. */
export async function listAll(source, params, signal) {
  const items = [];
  for (let page = 1; ; page += 1) {
    const result = await source.list({ ...params, page, limit: 200 }, signal);
    items.push(...result.items);
    if (page >= result.meta.pages) return items;
  }
}
