import { query } from '../config/database.js';

const USER = `u.id, u.name, u.email, u.password_hash, u.is_active, u.created_at, r.name AS role
  FROM users u JOIN roles r ON r.id = u.role_id`;

export const findByEmail = async (email) => (await query(`SELECT ${USER} WHERE u.email = $1`, [email])).rows[0];
export const findById = async (id, db = { query }) => (await db.query(`SELECT ${USER} WHERE u.id = $1`, [id])).rows[0];

export async function create({ name, email, passwordHash, role }) {
  const { rows } = await query(
    `INSERT INTO users (name, email, password_hash, role_id)
     VALUES ($1, $2, $3, (SELECT id FROM roles WHERE name = $4)) RETURNING id`,
    [name, email, passwordHash, role]
  );
  return findById(rows[0].id);
}

export async function updateName(id, name) {
  await query('UPDATE users SET name = $2 WHERE id = $1', [id, name]);
  return findById(id);
}

export const updatePassword = (id, passwordHash, db = { query }) =>
  db.query('UPDATE users SET password_hash = $2 WHERE id = $1', [id, passwordHash]);

export async function updateAccess(db, id, { role, isActive }) {
  await db.query(
    `UPDATE users SET role_id = COALESCE((SELECT id FROM roles WHERE name = $2), role_id),
                      is_active = COALESCE($3, is_active) WHERE id = $1`,
    [id, role ?? null, isActive ?? null]
  );
}

/** Trava os administradores ativos para que duas alteracoes simultaneas nao removam o ultimo. */
export async function lockActiveAdmins(db) {
  const { rows } = await db.query(
    `SELECT u.id FROM users u JOIN roles r ON r.id = u.role_id
     WHERE r.name = 'admin' AND u.is_active ORDER BY u.id FOR UPDATE OF u`
  );
  return rows.map((row) => row.id);
}

export async function list({ terms, page, limit }) {
  const { rows } = await query(
    `SELECT u.id, u.name, u.email, u.is_active, u.created_at, r.name AS role, count(*) OVER () AS total,
            (SELECT count(*) FROM favorites f WHERE f.user_id = u.id) AS favorites_count
     FROM users u JOIN roles r ON r.id = u.role_id
     WHERE search_text(u.name || ' ' || u.email) LIKE ALL (SELECT search_text(term) FROM unnest($1::text[]) term)
     ORDER BY u.created_at DESC, u.id DESC LIMIT $2 OFFSET $3`,
    [terms, limit, (page - 1) * limit]
  );
  return { rows, total: rows[0]?.total ?? 0 };
}

// ---------- Sessoes ----------
export async function createSession(userId, days) {
  await query('DELETE FROM sessions WHERE user_id = $1 AND expires_at < now()', [userId]);
  const { rows } = await query(
    `INSERT INTO sessions (user_id, expires_at) VALUES ($1, now() + make_interval(days => $2)) RETURNING id, expires_at`,
    [userId, days]
  );
  return rows[0];
}

export const findSessionUser = async (sessionId) =>
  (
    await query(`SELECT ${USER} JOIN sessions s ON s.user_id = u.id
                 WHERE s.id = $1 AND s.expires_at > now() AND u.is_active`, [sessionId])
  ).rows[0];

export const deleteSession = (sessionId) => query('DELETE FROM sessions WHERE id = $1', [sessionId]);
export const deleteUserSessions = (userId, exceptId = null, db = { query }) =>
  db.query('DELETE FROM sessions WHERE user_id = $1 AND id IS DISTINCT FROM $2', [userId, exceptId]);

// ---------- Recuperacao de senha ----------
export async function createPasswordReset(userId, tokenHash) {
  await query('DELETE FROM password_resets WHERE user_id = $1', [userId]);
  await query(`INSERT INTO password_resets (token_hash, user_id, expires_at) VALUES ($1, $2, now() + interval '1 hour')`, [
    tokenHash,
    userId
  ]);
}

export const consumePasswordReset = async (db, tokenHash) =>
  (
    await db.query(
      `UPDATE password_resets SET used_at = now()
       WHERE token_hash = $1 AND used_at IS NULL AND expires_at > now() RETURNING user_id`,
      [tokenHash]
    )
  ).rows[0]?.user_id;
