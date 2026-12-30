/**
 * PostgreSQL local e isolado para desenvolvimento.
 * Usa os binarios do PostgreSQL ja instalado, mas guarda os dados em ".pgdata",
 * dentro do projeto, sem tocar no servidor principal da maquina.
 */
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import pg from 'pg';
import { env, ROOT_DIR } from '../src/config/env.js';

const DATA_DIR = path.join(ROOT_DIR, '.pgdata');
const LOG_FILE = path.join(DATA_DIR, 'server.log');
const exe = process.platform === 'win32' ? '.exe' : '';

function findBinDir() {
  const candidates = [];
  if (process.env.PG_BIN) candidates.push(process.env.PG_BIN);
  for (const base of ['C:/Program Files/PostgreSQL', '/usr/lib/postgresql', '/Library/PostgreSQL']) {
    if (!fs.existsSync(base)) continue;
    const versions = fs.readdirSync(base).sort((a, b) => Number(b) - Number(a));
    candidates.push(...versions.map((version) => path.join(base, version, 'bin')));
  }
  candidates.push('/opt/homebrew/bin', '/usr/local/bin', '/usr/bin');
  return candidates.find((dir) => fs.existsSync(path.join(dir, `initdb${exe}`)));
}

function fail(message) {
  console.error(`\n[banco local] ${message}\n`);
  process.exit(1);
}

const url = new URL(env.databaseUrl);
if (!['localhost', '127.0.0.1'].includes(url.hostname)) {
  fail('DATABASE_URL aponta para outro servidor; o banco local nao e necessario.');
}
const port = url.port || '5432';
const user = decodeURIComponent(url.username);
const password = decodeURIComponent(url.password);

const binDir = findBinDir();
if (!binDir) fail('PostgreSQL nao encontrado. Instale-o ou informe a pasta "bin" na variavel PG_BIN.');
const bin = (name) => path.join(binDir, name + exe);
const isRunning = () => spawnSync(bin('pg_ctl'), ['status', '-D', DATA_DIR]).status === 0;

function initialize() {
  console.log('[banco local] Criando o cluster em .pgdata ...');
  const passwordFile = path.join(os.tmpdir(), `baixotabs-${process.pid}.pw`);
  fs.writeFileSync(passwordFile, password, { mode: 0o600 });
  const result = spawnSync(
    bin('initdb'),
    ['-D', DATA_DIR, '-U', user, `--pwfile=${passwordFile}`, '--auth=scram-sha-256', '--encoding=UTF8', '--no-locale'],
    { encoding: 'utf8' }
  );
  fs.unlinkSync(passwordFile);
  if (result.status !== 0) fail(result.stderr || 'initdb falhou.');
}

async function connect(database) {
  const adminUrl = new URL(url);
  adminUrl.pathname = `/${database}`;
  for (let attempt = 0; ; attempt += 1) {
    const client = new pg.Client({ connectionString: adminUrl.toString() });
    try {
      await client.connect();
      return client;
    } catch (error) {
      if (attempt >= 30) throw error;
      await new Promise((resolve) => setTimeout(resolve, 500));
    }
  }
}

const portInUse = () =>
  new Promise((resolve) => {
    const socket = net.connect({ host: '127.0.0.1', port: Number(port) });
    socket.once('connect', () => { socket.destroy(); resolve(true); });
    socket.once('error', () => resolve(false));
  });

async function start() {
  if (!fs.existsSync(path.join(DATA_DIR, 'PG_VERSION'))) initialize();
  if (!isRunning()) {
    if (await portInUse()) fail(`A porta ${port} ja esta em uso por outro programa. Troque a porta em DATABASE_URL e TEST_DATABASE_URL.`);
    spawn(bin('pg_ctl'), ['start', '-D', DATA_DIR, '-l', LOG_FILE, '-o', `-p ${port} -c listen_addresses=127.0.0.1`], {
      detached: true,
      stdio: 'ignore',
      windowsHide: true
    }).unref();
  }
  const client = await connect('postgres').catch((error) =>
    fail(`Nao foi possivel iniciar (${error.message}). Veja ${LOG_FILE}.`)
  );
  const databases = [env.databaseUrl, env.testDatabaseUrl].filter(Boolean).map((value) => new URL(value).pathname.slice(1));
  for (const name of databases) {
    const { rowCount } = await client.query('SELECT 1 FROM pg_database WHERE datname = $1', [name]);
    if (!rowCount) await client.query(`CREATE DATABASE ${pg.escapeIdentifier(name)}`);
  }
  await client.end();
  console.log(`[banco local] Em execucao na porta ${port}.`);
}

const command = process.argv[2];
if (command === 'start') await start();
else if (command === 'stop') {
  if (isRunning()) spawnSync(bin('pg_ctl'), ['stop', '-D', DATA_DIR, '-m', 'fast'], { stdio: 'inherit' });
  else console.log('[banco local] Ja esta parado.');
} else if (command === 'status') console.log(`[banco local] ${isRunning() ? `Em execucao na porta ${port}` : 'Parado'}.`);
else fail('Use: start | stop | status');
