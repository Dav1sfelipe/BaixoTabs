import { query } from '../config/database.js';

const SELECT = `
  SELECT al.*, a.name AS artist_name, a.slug AS artist_slug, count(*) OVER () AS total,
    (SELECT count(*) FROM songs s WHERE s.album_id = al.id AND s.status = 'published') AS songs_count
  FROM albums al JOIN artists a ON a.id = al.artist_id`;

/** A busca encontra albuns pelo titulo ou pelo nome do artista. */
export async function list({ terms = [], artistId = null, page = 1, limit = 24 }) {
  const { rows } = await query(
    `${SELECT}
     WHERE search_text(al.title || ' ' || a.name) LIKE ALL (SELECT search_text(term) FROM unnest($1::text[]) term)
       AND ($2::int IS NULL OR al.artist_id = $2)
     ORDER BY ${artistId ? 'al.release_year DESC NULLS LAST,' : ''} search_text(al.title), al.id LIMIT $3 OFFSET $4`,
    [terms, artistId, limit, (page - 1) * limit]
  );
  return { rows, total: rows[0]?.total ?? 0 };
}

export const findById = async (id) => (await query(`${SELECT} WHERE al.id = $1`, [id])).rows[0];
export const insert = async (album) =>
  (
    await query('INSERT INTO albums (title, artist_id, release_year, cover_url) VALUES ($1, $2, $3, $4) RETURNING id', [
      album.title, album.artistId, album.releaseYear, album.coverUrl
    ])
  ).rows[0].id;
export const update = (id, album) =>
  query('UPDATE albums SET title = $2, artist_id = $3, release_year = $4, cover_url = $5 WHERE id = $1', [
    id, album.title, album.artistId, album.releaseYear, album.coverUrl
  ]);
export const countSongs = async (id) => (await query('SELECT count(*) AS total FROM songs WHERE album_id = $1', [id])).rows[0].total;
export const remove = async (id) => (await query('DELETE FROM albums WHERE id = $1', [id])).rowCount > 0;
