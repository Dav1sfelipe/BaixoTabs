import * as admin from '../services/adminService.js';
import * as catalog from '../services/catalogService.js';
import * as songs from '../services/songService.js';
import { paginated } from '../utils/respond.js';
import { parseTablature } from '../utils/tablature.js';

const ok = (action) => async (req, res) => res.json({ data: await action(req.valid, req) });
const created = (action) => async (req, res) => res.status(201).json({ data: await action(req.valid, req) });
const empty = (action) => async (req, res) => {
  await action(req.valid, req);
  res.status(204).end();
};

export const stats = ok(({ query }) => admin.getStats(query.days));

export async function listSongs(req, res) {
  const { status = null, ...query } = req.valid.query;
  paginated(res, await songs.listSongs({ ...query, status, sort: 'recent' }), query);
}
export const getSong = ok(({ params }) => songs.getSongForEdit(params.id));
export const createSong = created(({ body }) => songs.createSong(body));
export const updateSong = ok(({ params, body }) => songs.updateSong(params.id, body));
export const deleteSong = empty(({ params }) => songs.deleteSong(params.id));
export const previewTablature = ok(({ body }) => {
  const { errors, content } = parseTablature(body.tab, body.tuning);
  return { valid: !errors.length, errors, content };
});

export const listArtists = async (req, res) =>
  paginated(res, await catalog.listArtists({ ...req.valid.query, sort: 'alpha' }), req.valid.query);
export const createArtist = created(({ body }) => catalog.createArtist(body));
export const updateArtist = ok(({ params, body }) => catalog.updateArtist(params.id, body));
export const deleteArtist = empty(({ params }) => catalog.deleteArtist(params.id));
export const associateSong = empty(({ params, body }) => songs.assignArtist(params.id, body.songId));

export const listAlbums = async (req, res) => paginated(res, await catalog.listAlbums(req.valid.query), req.valid.query);
export const createAlbum = created(({ body }) => catalog.createAlbum(body));
export const updateAlbum = ok(({ params, body }) => catalog.updateAlbum(params.id, body));
export const deleteAlbum = empty(({ params }) => catalog.deleteAlbum(params.id));

export const createGenre = created(({ body }) => catalog.createGenre(body));
export const updateGenre = ok(({ params, body }) => catalog.updateGenre(params.id, body));
export const deleteGenre = empty(({ params }) => catalog.deleteGenre(params.id));

export const listUsers = async (req, res) => paginated(res, await admin.listUsers(req.valid.query), req.valid.query);
export const updateUser = ok(({ params, body }, req) => admin.updateUserAccess(req.user.id, params.id, body));

export const upload = (req, res) => res.status(201).json({ data: { url: req.uploadedUrl } });
