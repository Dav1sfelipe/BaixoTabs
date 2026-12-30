import * as catalog from '../services/catalogService.js';
import * as songs from '../services/songService.js';
import { paginated } from '../utils/respond.js';

export const listSongs = async (req, res) => paginated(res, await songs.listSongs(req.valid.query), req.valid.query);
export const getSong = async (req, res) =>
  res.json({ data: await songs.getSong(req.valid.params.slug, req.valid.query.semitones) });
export const registerView = async (req, res) =>
  res.json({
    data: await songs.registerView(req.valid.params.slug, { userId: req.user?.id, ip: req.ip, userAgent: req.get('user-agent') || '' })
  });

export const listArtists = async (req, res) => paginated(res, await catalog.listArtists(req.valid.query), req.valid.query);
export const getArtist = async (req, res) => res.json({ data: await catalog.getArtist(req.valid.params.slug) });
export const listGenres = async (req, res) => res.json({ data: await catalog.listGenres() });

export async function search(req, res) {
  const { page, limit, type, q } = req.valid.query;
  const { songs: songResults, artists, albums, total } = await catalog.search(req.valid.query);
  const counts = { songs: songResults.total, artists: artists.total, albums: albums.total };
  const paged = type === 'all' ? counts.songs : counts[type];
  res.json({
    data: { songs: songResults.items, artists: artists.items, albums: albums.items },
    meta: { q, type, total, counts, page, limit, pages: Math.ceil(paged / limit) }
  });
}

// ---------- Favoritos ----------
export const listFavorites = async (req, res) => res.json({ data: await songs.listFavorites(req.user.id) });
export async function addFavorite(req, res) {
  await songs.addFavorite(req.user.id, req.valid.params.id);
  res.status(204).end();
}
export async function removeFavorite(req, res) {
  await songs.removeFavorite(req.user.id, req.valid.params.id);
  res.status(204).end();
}
