import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const here = path.dirname(fileURLToPath(import.meta.url));
export const BACKEND_DIR = path.resolve(here, '../..');
export const ROOT_DIR = path.resolve(BACKEND_DIR, '..');

dotenv.config({ path: path.join(ROOT_DIR, '.env'), quiet: true });

const nodeEnv = process.env.NODE_ENV || 'development';

function required(name) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Variavel de ambiente ausente: ${name}. Copie .env.example para .env e preencha os valores.`);
  }
  return value;
}

export const env = {
  nodeEnv,
  isProduction: nodeEnv === 'production',
  isTest: nodeEnv === 'test',
  port: Number(process.env.PORT) || 3333,
  databaseUrl: required('DATABASE_URL'),
  testDatabaseUrl: process.env.TEST_DATABASE_URL || '',
  databaseSsl: process.env.DATABASE_SSL === 'true',
  jwtSecret: required('JWT_SECRET'),
  jwtExpiresInDays: Number(process.env.JWT_EXPIRES_IN_DAYS) || 7,
  corsOrigins: (process.env.CORS_ORIGINS || '').split(',').map((origin) => origin.trim()).filter(Boolean),
  appUrl: (process.env.APP_URL || 'http://localhost:5173').replace(/\/$/, ''),
  trustProxy: Number(process.env.TRUST_PROXY) || 0,
  admin: {
    name: process.env.ADMIN_NAME || '',
    email: process.env.ADMIN_EMAIL || '',
    password: process.env.ADMIN_PASSWORD || ''
  },
  smtp: {
    host: process.env.SMTP_HOST || '',
    port: Number(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_SECURE === 'true',
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
    from: process.env.MAIL_FROM || 'BaixoTabs <nao-responda@exemplo.com>'
  },
  uploadsDir: process.env.UPLOADS_DIR || path.join(BACKEND_DIR, 'uploads')
};

if (env.jwtSecret.length < 32) throw new Error('JWT_SECRET precisa ter pelo menos 32 caracteres.');
