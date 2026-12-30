import { query } from '../config/database.js';

const VIEWS = '(SELECT count(*) FROM views v WHERE v.song_id = s.id)';

const SUMMARY = `
  s.id, s.title, s.slug, s.release_year, s.difficulty, s.tuning, s.musical_key, s.bpm, s.status, s.created_at,
  s.cover_url, s.content_origin, s.rights_note,
  COALESCE(s.cover_url, al.cover_url) AS effective_cover_url,
  s.artist_id, ar.name AS artist_name, ar.slug AS artist_slug, ar.image_url AS artist_image_url,
  s.album_id, al.title AS album_title,
  s.genre_id, g.name AS genre_name, g.slug AS genre_slug,
  EXISTS (SELECT 1 FROM tablatures t WHERE t.song_id = s.id) AS has_tab,
  EXISTS (SELECT 1 FROM lyrics l WHERE l.song_id = s.id
          AND regexp_replace(l.content, '\\[[^]]*\\]', '', 'g') ~ '\\S') AS has_lyrics,
  EXISTS (SELECT 1 FROM videos vi WHERE vi.song_id = s.id) AS has_video,
  ${VIEWS} AS views`;

const FROM = `
  FROM songs s
  JOIN artists ar ON ar.id = s.artist_id
  LEFT JOIN albums al ON al.id = s.album_id
  LEFT JOIN genres g ON g.id = s.genre_id`;

const ORDER = {
  popular: `${VIEWS} DESC, s.created_at DESC, s.id DESC`,
  recent: 's.created_at DESC, s.id DESC',
  alpha: 'search_text(s.title), s.id'
};

/**
 * Cada termo precisa aparecer no titulo, artista, album ou genero.
 * Os UNIONs permitem que cada coluna use o seu proprio indice de trigramas.
 */
const termFilter = (param) => `s.id IN (
    SELECT id FROM songs WHERE search_text(title) LIKE search_text(${param})
    UNION SELECT so.id FROM songs so JOIN artists a ON a.id = so.artist_id WHERE search_text(a.name) LIKE search_text(${param})
    UNION SELECT so.id FROM songs so JOIN albums b ON b.id = so.album_id WHERE search_text(b.title) LIKE search_text(${param})
    UNION SELECT so.id FROM songs so JOIN genres ge ON ge.id = so.genre_id WHERE search_text(ge.name) LIKE search_text(${param}))`;

export async function list({ terms = [], genre, artist, artistId, album, difficulty, status = 'published', sort = 'popular', page = 1, limit = 24 }) {
  const params = [];
  const where = [];
  const add = (sql, value) => {
    params.push(value);
    where.push(sql(`$${params.length}`));
  };
  if (status) add((p) => `s.status = ${p}`, status);
  if (genre) add((p) => `g.slug = ${p}`, genre);
  if (artist) add((p) => `ar.slug = ${p}`, artist);
  if (artistId) add((p) => `s.artist_id = ${p}`, artistId);
  if (album) add((p) => `s.album_id = ${p}`, album);
  if (difficulty) add((p) => `s.difficulty = ${p}`, difficulty);
  for (const term of terms) add(termFilter, term);
  const filter = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const [{ rows }, count] = await Promise.all([
    query(`SELECT ${SUMMARY} ${FROM} ${filter} ORDER BY ${ORDER[sort]} LIMIT ${Number(limit)} OFFSET ${(Number(page) - 1) * Number(limit)}`, params),
    query(`SELECT count(*) AS total ${FROM} ${filter}`, params)
  ]);
  return { rows, total: count.rows[0].total };
}

export const findBySlug = async (slug) =>
  (await query(`SELECT ${SUMMARY} ${FROM} WHERE s.slug = $1 AND s.status = 'published'`, [slug])).rows[0];
export const findById = async (id) => (await query(`SELECT ${SUMMARY} ${FROM} WHERE s.id = $1`, [id])).rows[0];

export const findSections = async (songId) =>
  (
    await query(
      `SELECT se.*, l.content AS lyrics, t.content AS tab FROM song_sections se
       LEFT JOIN lyrics l ON l.section_id = se.id
       LEFT JOIN tablatures t ON t.section_id = se.id
       WHERE se.song_id = $1 ORDER BY se.position`,
      [songId]
    )
  ).rows;

export const findVideo = async (songId) => (await query('SELECT * FROM videos WHERE song_id = $1', [songId])).rows[0];
export const slugExists = async (slug) => (await query('SELECT 1 FROM songs WHERE slug = $1', [slug])).rowCount > 0;

const columns = (song) => [
  song.title, song.artistId, song.albumId, song.genreId, song.coverUrl, song.releaseYear, song.tuning,
  song.key, song.bpm, song.difficulty, song.status, song.contentOrigin, song.rightsNote
];

export async function insert(db, song, slug) {
  const { rows } = await db.query(
    `INSERT INTO songs (title, artist_id, album_id, genre_id, cover_url, release_year, tuning, musical_key, bpm,
                        difficulty, status, content_origin, rights_note, slug)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14) RETURNING id`,
    [...columns(song), slug]
  );
  return rows[0].id;
}

export async function update(db, id, song) {
  const { rowCount } = await db.query(
    `UPDATE songs SET title = $1, artist_id = $2, album_id = $3, genre_id = $4, cover_url = $5, release_year = $6,
       tuning = $7, musical_key = $8, bpm = $9, difficulty = $10, status = $11, content_origin = $12, rights_note = $13
     WHERE id = $14`,
    [...columns(song), id]
  );
  return rowCount > 0;
}

/** Regrava trechos, letras, tablaturas e video dentro da transacao recebida. */
export async function replaceContent(db, songId, { sections, tuning, video }) {
  await db.query('DELETE FROM song_sections WHERE song_id = $1', [songId]);
  for (const [position, section] of sections.entries()) {
    const { rows } = await db.query(
      `INSERT INTO song_sections (song_id, type, label, position, start_ms, end_ms)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
      [songId, section.type, section.label, position, section.startMs, section.endMs]
    );
    const sectionId = rows[0].id;
    if (section.lyrics) {
      await db.query('INSERT INTO lyrics (song_id, section_id, content) VALUES ($1, $2, $3)', [songId, sectionId, section.lyrics]);
    }
    if (section.tab) {
      await db.query('INSERT INTO tablatures (song_id, section_id, tuning, content) VALUES ($1, $2, $3, $4)', [
        songId, sectionId, tuning, section.tab
      ]);
    }
  }
  await db.query('DELETE FROM videos WHERE song_id = $1', [songId]);
  if (video) {
    await db.query('INSERT INTO videos (song_id, provider, external_id, title, is_synced) VALUES ($1, $2, $3, $4, $5)', [
      songId, video.provider, video.externalId, video.title, video.isSynced
    ]);
  }
}

export const remove = async (id) => (await query('DELETE FROM songs WHERE id = $1', [id])).rowCount > 0;

export const assignArtist = async (songId, artistId) =>
  (
    await query(
      `UPDATE songs SET artist_id = $2, album_id = CASE WHEN artist_id = $2 THEN album_id END WHERE id = $1`,
      [songId, artistId]
    )
  ).rowCount > 0;

/** Conta no maximo uma visualizacao por visitante a cada 30 minutos. */
export const registerView = async (songId, userId, visitorHash) =>
  (
    await query(
      `INSERT INTO views (song_id, user_id, visitor_hash)
       SELECT $1::int, $2::int, $3::text WHERE NOT EXISTS (
         SELECT 1 FROM views WHERE song_id = $1::int AND visitor_hash = $3::text AND viewed_at > now() - interval '30 minutes')`,
      [songId, userId, visitorHash]
    )
  ).rowCount > 0;

// ---------- Favoritos ----------
export const listFavorites = async (userId) =>
  (
    await query(
      `SELECT ${SUMMARY} ${FROM} JOIN favorites f ON f.song_id = s.id
       WHERE f.user_id = $1 AND s.status = 'published' ORDER BY f.created_at DESC, s.id DESC`,
      [userId]
    )
  ).rows;
export const addFavorite = (userId, songId) =>
  query('INSERT INTO favorites (user_id, song_id) VALUES ($1, $2) ON CONFLICT DO NOTHING', [userId, songId]);
export const removeFavorite = (userId, songId) =>
  query('DELETE FROM favorites WHERE user_id = $1 AND song_id = $2', [userId, songId]);

export const listForSitemap = async () =>
  (await query(`SELECT slug, updated_at FROM songs WHERE status = 'published' ORDER BY id`)).rows;
