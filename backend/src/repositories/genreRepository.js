import { query } from '../config/database.js';

const SELECT = `SELECT g.*, (SELECT count(*) FROM songs s WHERE s.genre_id = g.id AND s.status = 'published') AS songs_count FROM genres g`;

export const list = async () => (await query(`${SELECT} ORDER BY g.position, search_text(g.name)`)).rows;
export const findById = async (id) => (await query(`${SELECT} WHERE g.id = $1`, [id])).rows[0];
export const slugExists = async (slug) => (await query('SELECT 1 FROM genres WHERE slug = $1', [slug])).rowCount > 0;
export const insert = async (name, slug) =>
  (await query('INSERT INTO genres (name, slug, position) VALUES ($1, $2, 50) RETURNING id', [name, slug])).rows[0].id;
export const update = async (id, name) => (await query('UPDATE genres SET name = $2 WHERE id = $1', [id, name])).rowCount > 0;
export const remove = async (id) => (await query('DELETE FROM genres WHERE id = $1', [id])).rowCount > 0;
