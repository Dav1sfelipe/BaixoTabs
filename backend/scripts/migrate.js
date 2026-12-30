import { pool } from '../src/config/database.js';
import { runMigrations } from '../src/config/migrator.js';

try {
  await runMigrations();
} catch (error) {
  console.error('[migrations] Falhou:', error.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
