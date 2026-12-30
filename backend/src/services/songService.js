import crypto from 'node:crypto';
import { withTransaction } from '../config/database.js';
import { env } from '../config/env.js';
import { toSection, toSongSummary, toVideo } from '../models/serializers.js';
import * as albums from '../repositories/albumRepository.js';
import * as artists from '../repositories/artistRepository.js';
import * as songs from '../repositories/songRepository.js';
import { badRequest, notFound } from '../utils/httpError.js';
import { transposeChords, transposeKey, transpositionOptions } from '../utils/music.js';
import { toLikeTerms } from '../utils/search.js';
import { uniqueSlug } from '../utils/slug.js';
import { transposeTablature } from '../utils/tablature.js';

const NOT_FOUND = 'Música não encontrada.';

export async function listSongs({ q = '', ...filters }) {
  const { rows, total } = await songs.list({ ...filters, terms: toLikeTerms(q) });
  return { items: rows.map(toSongSummary), total };
}

async function withContent(row) {
  const [sections, video] = await Promise.all([songs.findSections(row.id), songs.findVideo(row.id)]);
  return {
    ...toSongSummary(row),
    artist: { id: row.artist_id, name: row.artist_name, slug: row.artist_slug, imageUrl: row.artist_image_url },
    contentOrigin: row.content_origin,
    rightsNote: row.rights_note,
    video: toVideo(video) || null,
    sections: sections.map(toSection)
  };
}

/** Musica completa. Com "semitones", tom, cifras e tablaturas ja saem transpostos. */
export async function getSong(slug, semitones = 0) {
  const row = await songs.findBySlug(slug);
  if (!row) throw notFound(NOT_FOUND);
  const song = await withContent(row);
  const key = transposeKey(song.key, semitones);
  return {
    ...song,
    sections: song.sections.map((section) => ({
      ...section,
      lyrics: transposeChords(section.lyrics, semitones, key),
      tab: transposeTablature(section.tab, song.tuning, semitones)
    })),
    transposition: { semitones, key, options: transpositionOptions(song.key) }
  };
}

export async function registerView(slug, { userId, ip, userAgent }) {
  const row = await songs.findBySlug(slug);
  if (!row) throw notFound(NOT_FOUND);
  const visitor = crypto.createHmac('sha256', env.jwtSecret).update(`${ip}|${userAgent}`).digest('hex').slice(0, 32);
  return { counted: await songs.registerView(row.id, userId ?? null, visitor) };
}

// ---------- Favoritos ----------
export const listFavorites = async (userId) => (await songs.listFavorites(userId)).map(toSongSummary);
export async function addFavorite(userId, songId) {
  const song = await songs.findById(songId);
  if (song?.status !== 'published') throw notFound(NOT_FOUND);
  await songs.addFavorite(userId, songId);
}
export const removeFavorite = (userId, songId) => songs.removeFavorite(userId, songId);

// ---------- Administracao ----------
export async function getSongForEdit(id) {
  const row = await songs.findById(id);
  if (!row) throw notFound(NOT_FOUND);
  // coverUrl aqui e somente a capa propria; albumCoverUrl e a usada na falta dela.
  return { ...(await withContent(row)), coverUrl: row.cover_url, albumCoverUrl: row.effective_cover_url };
}

async function checkRelations({ artistId, albumId }) {
  if (!(await artists.findById(artistId))) throw badRequest('Artista não encontrado.', { artistId: 'Artista não encontrado.' });
  if (albumId && (await albums.findById(albumId))?.artist_id !== artistId) {
    throw badRequest('O álbum não pertence ao artista.', { albumId: 'O álbum não pertence ao artista selecionado.' });
  }
}

export async function createSong(data) {
  await checkRelations(data);
  const slug = await uniqueSlug(data.title, songs.slugExists);
  const id = await withTransaction(async (db) => {
    const songId = await songs.insert(db, data, slug);
    await songs.replaceContent(db, songId, data);
    return songId;
  });
  return getSongForEdit(id);
}

export async function updateSong(id, data) {
  await checkRelations(data);
  await withTransaction(async (db) => {
    if (!(await songs.update(db, id, data))) throw notFound(NOT_FOUND);
    await songs.replaceContent(db, id, data);
  });
  return getSongForEdit(id);
}

export async function deleteSong(id) {
  if (!(await songs.remove(id))) throw notFound(NOT_FOUND);
}

export async function assignArtist(artistId, songId) {
  await checkRelations({ artistId });
  if (!(await songs.assignArtist(songId, artistId))) throw notFound(NOT_FOUND);
}
