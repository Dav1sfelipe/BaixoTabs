import { query } from '../config/database.js';

// Somente musicas publicadas contam nos totais publicos.
const SELECT = `
  SELECT a.*, g.name AS genre_name, g.slug AS genre_slug, count(*) OVER () AS total,
    (SELECT count(*) FROM songs s WHERE s.artist_id = a.id AND s.status = 'published') AS songs_count,
    (SELECT count(*) FROM views v JOIN songs s ON s.id = v.song_id WHERE s.artist_id = a.id AND s.status = 'published') AS views
  FROM artists a LEFT JOIN genres g ON g.id = a.genre_id`;

export async function list({ terms = [], genre = null, sort = 'popular', page = 1, limit = 24 }) {
  const { rows } = await query(
    `SELECT * FROM (${SELECT}
       WHERE search_text(a.name) LIKE ALL (SELECT search_text(term) FROM unnest($1::text[]) term)
         AND ($2::text IS NULL OR g.slug = $2)) x
     ORDER BY ${sort === 'alpha' ? '' : 'views DESC, songs_count DESC,'} search_text(name), id
     LIMIT $3 OFFSET $4`,
    [terms, genre, limit, (page - 1) * limit]
  );
  return { rows, total: rows[0]?.total ?? 0 };
}

export const findBySlug = async (slug) => (await query(`${SELECT} WHERE a.slug = $1`, [slug])).rows[0];
export const findById = async (id) => (await query(`${SELECT} WHERE a.id = $1`, [id])).rows[0];
export const slugExists = async (slug) => (await query('SELECT 1 FROM artists WHERE slug = $1', [slug])).rowCount > 0;

export const insert = async (artist, slug) =>
  (
    await query('INSERT INTO artists (name, bio, image_url, genre_id, slug) VALUES ($1, $2, $3, $4, $5) RETURNING id', [
      artist.name, artist.bio, artist.imageUrl, artist.genreId, slug
    ])
  ).rows[0].id;

export const update = async (id, artist) =>
  (
    await query('UPDATE artists SET name = $2, bio = $3, image_url = $4, genre_id = $5 WHERE id = $1', [
      id, artist.name, artist.bio, artist.imageUrl, artist.genreId
    ])
  ).rowCount > 0;

export const countSongs = async (id) => (await query('SELECT count(*) AS total FROM songs WHERE artist_id = $1', [id])).rows[0].total;
export const remove = async (id) => (await query('DELETE FROM artists WHERE id = $1', [id])).rowCount > 0;
export const listForSitemap = async () => (await query('SELECT slug, updated_at FROM artists ORDER BY id')).rows;
