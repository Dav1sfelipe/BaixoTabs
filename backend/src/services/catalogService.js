import { toAlbum, toArtist, toGenre } from '../models/serializers.js';
import * as albums from '../repositories/albumRepository.js';
import * as artists from '../repositories/artistRepository.js';
import * as genres from '../repositories/genreRepository.js';
import { conflict, notFound } from '../utils/httpError.js';
import { toLikeTerms } from '../utils/search.js';
import { uniqueSlug } from '../utils/slug.js';
import { listSongs } from './songService.js';

const ensure = (value, message) => {
  if (!value) throw notFound(message);
  return value;
};
const plural = (total) => (total === 1 ? '1 música' : `${total} músicas`);

// ---------- Artistas ----------
export async function listArtists({ q = '', ...filters }) {
  const { rows, total } = await artists.list({ ...filters, terms: toLikeTerms(q) });
  return { items: rows.map(toArtist), total };
}
export async function getArtist(slug) {
  const artist = toArtist(ensure(await artists.findBySlug(slug), 'Artista não encontrado.'));
  const { rows } = await albums.list({ artistId: artist.id, limit: 100 });
  return { ...artist, albums: rows.map(toAlbum) };
}
export const getArtistById = async (id) => toArtist(ensure(await artists.findById(id), 'Artista não encontrado.'));
export const createArtist = async (data) => getArtistById(await artists.insert(data, await uniqueSlug(data.name, artists.slugExists)));
export async function updateArtist(id, data) {
  ensure(await artists.update(id, data), 'Artista não encontrado.');
  return getArtistById(id);
}
export async function deleteArtist(id) {
  const total = await artists.countSongs(id);
  if (total) throw conflict(`Este artista possui ${plural(total)}. Exclua ou associe a outro artista antes.`);
  ensure(await artists.remove(id), 'Artista não encontrado.');
}

// ---------- Albuns ----------
export async function listAlbums({ q = '', ...filters }) {
  const { rows, total } = await albums.list({ ...filters, terms: toLikeTerms(q) });
  return { items: rows.map(toAlbum), total };
}
const getAlbum = async (id) => toAlbum(ensure(await albums.findById(id), 'Álbum não encontrado.'));
export async function createAlbum(data) {
  ensure(await artists.findById(data.artistId), 'Artista não encontrado.');
  return getAlbum(await albums.insert(data));
}
export async function updateAlbum(id, data) {
  const current = await getAlbum(id);
  ensure(await artists.findById(data.artistId), 'Artista não encontrado.');
  const total = await albums.countSongs(id);
  if (total && current.artist.id !== data.artistId) throw conflict(`Não é possível trocar o artista: o álbum possui ${plural(total)}.`);
  await albums.update(id, data);
  return getAlbum(id);
}
export const deleteAlbum = async (id) => ensure(await albums.remove(id), 'Álbum não encontrado.');

// ---------- Generos ----------
export const listGenres = async () => (await genres.list()).map(toGenre);
const getGenre = async (id) => toGenre(ensure(await genres.findById(id), 'Gênero não encontrado.'));
export const createGenre = async ({ name }) => getGenre(await genres.insert(name, await uniqueSlug(name, genres.slugExists)));
export async function updateGenre(id, { name }) {
  ensure(await genres.update(id, name), 'Gênero não encontrado.');
  return getGenre(id);
}
export const deleteGenre = async (id) => ensure(await genres.remove(id), 'Gênero não encontrado.');

// ---------- Busca ----------
export async function search({ q, type, page, limit }) {
  const wants = (name) => type === 'all' || type === name;
  const paging = type === 'all' ? { page: 1, limit: 8 } : { page, limit };
  const none = { items: [], total: 0 };
  const [songs, artistResults, albumResults] = await Promise.all([
    wants('songs') ? listSongs({ q, page, limit }) : none,
    wants('artists') ? listArtists({ q, ...paging }) : none,
    wants('albums') ? listAlbums({ q, ...paging }) : none
  ]);
  return { songs, artists: artistResults, albums: albumResults, total: songs.total + artistResults.total + albumResults.total };
}
