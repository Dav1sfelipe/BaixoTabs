import fs from 'node:fs/promises';
import path from 'node:path';
import { pool, withTransaction } from './database.js';
import { BACKEND_DIR } from './env.js';

const MIGRATIONS_DIR = path.join(BACKEND_DIR, 'migrations');

/** Aplica, em ordem e uma unica vez, cada arquivo .sql de backend/migrations. */
export async function runMigrations({ log = console.log } = {}) {
  await pool.query(`CREATE TABLE IF NOT EXISTS schema_migrations (
    name TEXT PRIMARY KEY, applied_at TIMESTAMPTZ NOT NULL DEFAULT now())`);
  const { rows } = await pool.query('SELECT name FROM schema_migrations');
  const applied = new Set(rows.map((row) => row.name));
  const files = (await fs.readdir(MIGRATIONS_DIR)).filter((file) => file.endsWith('.sql')).sort();
  for (const file of files) {
    if (applied.has(file)) continue;
    const sql = await fs.readFile(path.join(MIGRATIONS_DIR, file), 'utf8');
    await withTransaction(async (client) => {
      await client.query(sql);
      await client.query('INSERT INTO schema_migrations (name) VALUES ($1)', [file]);
    });
    log(`[migrations] ${file} aplicada`);
  }
  log('[migrations] Banco atualizado.');
}
