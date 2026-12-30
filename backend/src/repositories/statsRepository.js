import { query } from '../config/database.js';
import { TIMEZONE } from '../models/constants.js';

export const totals = async () =>
  (
    await query(`SELECT
      (SELECT count(*) FROM songs) AS songs,
      (SELECT count(*) FROM songs WHERE status = 'published') AS "publishedSongs",
      (SELECT count(*) FROM artists) AS artists,
      (SELECT count(*) FROM users) AS users,
      (SELECT count(*) FROM views) AS views,
      (SELECT count(*) FROM favorites) AS favorites`)
  ).rows[0];

const DAYS = `WITH days AS (
  SELECT day::date FROM generate_series(
    (now() AT TIME ZONE '${TIMEZONE}')::date - ($1::int - 1), (now() AT TIME ZONE '${TIMEZONE}')::date, interval '1 day') day)`;

export const dailyViews = async (days) =>
  (
    await query(
      `${DAYS}, counted AS (
         SELECT (viewed_at AT TIME ZONE '${TIMEZONE}')::date AS day, count(*) AS total FROM views
         WHERE viewed_at > now() - make_interval(days => $1::int + 1) GROUP BY 1)
       SELECT to_char(d.day, 'YYYY-MM-DD') AS date, COALESCE(c.total, 0) AS value
       FROM days d LEFT JOIN counted c USING (day) ORDER BY d.day`,
      [days]
    )
  ).rows;

/** Total acumulado de usuarios ao fim de cada dia. */
export const userGrowth = async (days) =>
  (
    await query(
      `${DAYS}
       SELECT to_char(d.day, 'YYYY-MM-DD') AS date,
         (SELECT count(*) FROM users u WHERE (u.created_at AT TIME ZONE '${TIMEZONE}')::date <= d.day) AS value
       FROM days d ORDER BY d.day`,
      [days]
    )
  ).rows;

export const topSongs = async (days, limit = 8) =>
  (
    await query(
      `SELECT s.id, s.title, s.slug, s.status, a.name AS artist, count(*) AS views
       FROM views v JOIN songs s ON s.id = v.song_id JOIN artists a ON a.id = s.artist_id
       WHERE (v.viewed_at AT TIME ZONE '${TIMEZONE}')::date > (now() AT TIME ZONE '${TIMEZONE}')::date - $1::int
       GROUP BY s.id, a.name ORDER BY views DESC, s.title LIMIT $2`,
      [days, limit]
    )
  ).rows;
