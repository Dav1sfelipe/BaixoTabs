/** Prepara o banco de testes (sempre recriado) e executa backend/tests. */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import pg from 'pg';
import { BACKEND_DIR, env } from '../src/config/env.js';

const url = env.testDatabaseUrl;
if (!url || !new URL(url).pathname.endsWith('_test')) {
  console.error('Defina TEST_DATABASE_URL com um banco cujo nome termine em "_test": o conteúdo dele é apagado a cada execução.');
  process.exit(1);
}

const client = new pg.Client({ connectionString: url });
await client.connect();
await client.query('DROP SCHEMA public CASCADE; CREATE SCHEMA public;');
await client.end();

const uploadsDir = fs.mkdtempSync(path.join(os.tmpdir(), 'baixotabs-uploads-'));
const files = fs.readdirSync(path.join(BACKEND_DIR, 'tests')).filter((file) => file.endsWith('.test.js')).map((file) => `tests/${file}`);
const { status } = spawnSync(process.execPath, ['--test', ...files], {
  cwd: BACKEND_DIR,
  stdio: 'inherit',
  env: { ...process.env, NODE_ENV: 'test', DATABASE_URL: url, UPLOADS_DIR: uploadsDir, SMTP_HOST: '' }
});
fs.rmSync(uploadsDir, { recursive: true, force: true });
process.exit(status ?? 1);
