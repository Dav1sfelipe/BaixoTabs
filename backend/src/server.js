import { createApp } from './app.js';
import { pool } from './config/database.js';
import { env } from './config/env.js';

const server = createApp().listen(env.port, () => console.log(`[api] http://localhost:${env.port}/api/v1`));

server.on('error', (error) => {
  console.error(error.code === 'EADDRINUSE' ? `[api] A porta ${env.port} já está em uso. Altere PORT no .env.` : error);
  process.exit(1);
});

function shutdown() {
  server.close(() => pool.end().finally(() => process.exit(0)));
  setTimeout(() => process.exit(1), 5000).unref();
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
