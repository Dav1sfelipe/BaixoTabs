/**
 * Cria o primeiro administrador ou promove uma conta existente.
 * Uso: npm run create-admin
 * Le ADMIN_NAME, ADMIN_EMAIL e ADMIN_PASSWORD do .env; o que faltar e perguntado no terminal.
 */
import readline from 'node:readline/promises';
import { pool, query } from '../src/config/database.js';
import { env } from '../src/config/env.js';
import { registerBody } from '../src/validators/auth.js';
import { hashPassword } from '../src/services/authService.js';
import * as users from '../src/repositories/userRepository.js';

export async function ensureAdmin(input) {
  const { name, email, password } = registerBody.parse(input);
  const existing = await users.findByEmail(email);
  if (existing) {
    await query(`UPDATE users SET is_active = TRUE, role_id = (SELECT id FROM roles WHERE name = 'admin') WHERE id = $1`, [existing.id]);
    return `${email} já existia e agora é administrador (a senha não foi alterada).`;
  }
  await users.create({ name, email, passwordHash: await hashPassword(password), role: 'admin' });
  return `Administrador ${email} criado.`;
}

if (process.argv[1]?.endsWith('create-admin.js')) {
  const terminal = readline.createInterface({ input: process.stdin, output: process.stdout });
  try {
    const answers = {
      name: env.admin.name || (await terminal.question('Nome: ')),
      email: env.admin.email || (await terminal.question('E-mail: ')),
      password: env.admin.password || (await terminal.question('Senha (mín. 8 caracteres, com letras e números): '))
    };
    console.log(`[admin] ${await ensureAdmin(answers)}`);
  } catch (error) {
    console.error('[admin]', error.issues ? error.issues.map((issue) => issue.message).join(' ') : error.message);
    process.exitCode = 1;
  } finally {
    terminal.close();
    await pool.end();
  }
}
