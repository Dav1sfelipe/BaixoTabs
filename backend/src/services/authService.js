import crypto from 'node:crypto';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { withTransaction } from '../config/database.js';
import { env } from '../config/env.js';
import { ROLES } from '../models/constants.js';
import { toUser } from '../models/serializers.js';
import * as users from '../repositories/userRepository.js';
import { badRequest, conflict, HttpError, unauthorized } from '../utils/httpError.js';
import { isMailConfigured, sendPasswordReset } from './mailService.js';

const ROUNDS = env.isTest ? 4 : 12;
// Comparado quando o e-mail nao existe, para o tempo de resposta nao revelar contas.
const DUMMY_HASH = bcrypt.hashSync('conta-inexistente', ROUNDS);

const sha256 = (value) => crypto.createHash('sha256').update(value).digest('hex');
export const hashPassword = (password) => bcrypt.hash(password, ROUNDS);

async function openSession(user) {
  const session = await users.createSession(user.id, env.jwtExpiresInDays);
  const token = jwt.sign({ sub: String(user.id), sid: session.id }, env.jwtSecret, {
    algorithm: 'HS256',
    expiresIn: `${env.jwtExpiresInDays}d`
  });
  return { token, expiresAt: session.expires_at, user: toUser(user) };
}

export async function register({ name, email, password }) {
  if (await users.findByEmail(email)) {
    throw conflict('Este e-mail já está cadastrado.', { email: 'Este e-mail já está cadastrado.' });
  }
  return openSession(await users.create({ name, email, passwordHash: await hashPassword(password), role: ROLES.USER }));
}

export async function login({ email, password }) {
  const user = await users.findByEmail(email);
  const matches = await bcrypt.compare(password, user?.password_hash ?? DUMMY_HASH);
  if (!user || !matches) throw unauthorized('E-mail ou senha incorretos.');
  if (!user.is_active) throw new HttpError(403, 'ACCOUNT_DISABLED', 'Esta conta está desativada.');
  return openSession(user);
}

/** Valida o JWT e a sessao no banco; permissoes sao sempre lidas do estado atual do usuario. */
export async function resolveSession(token) {
  let payload;
  try {
    payload = jwt.verify(token, env.jwtSecret, { algorithms: ['HS256'] });
  } catch {
    return null;
  }
  const row = await users.findSessionUser(payload.sid);
  return row ? { user: toUser(row), sessionId: payload.sid } : null;
}

export const logout = (sessionId) => users.deleteSession(sessionId);
export const updateProfile = async (userId, { name }) => toUser(await users.updateName(userId, name));

export async function changePassword(userId, sessionId, { currentPassword, password }) {
  const user = await users.findById(userId);
  if (!(await bcrypt.compare(currentPassword, user.password_hash))) {
    throw badRequest('A senha atual está incorreta.', { currentPassword: 'A senha atual está incorreta.' });
  }
  await users.updatePassword(userId, await hashPassword(password));
  await users.deleteUserSessions(userId, sessionId);
}

export async function requestPasswordReset({ email }) {
  if (!isMailConfigured() && env.isProduction) {
    throw new HttpError(503, 'MAIL_NOT_CONFIGURED', 'A recuperação de senha está indisponível: o envio de e-mails não foi configurado.');
  }
  const user = await users.findByEmail(email);
  if (!user?.is_active) return null;
  const token = crypto.randomBytes(32).toString('hex');
  await users.createPasswordReset(user.id, sha256(token));
  // Sem await: falha ou demora do SMTP nao pode revelar que o e-mail existe.
  sendPasswordReset({ email, name: user.name, link: `${env.appUrl}/redefinir-senha?token=${token}` }).catch((error) =>
    console.error('[e-mail] Falha no envio:', error.message)
  );
  return token;
}

export async function resetPassword({ token, password }) {
  const passwordHash = await hashPassword(password);
  await withTransaction(async (db) => {
    const userId = await users.consumePasswordReset(db, sha256(token));
    if (!userId) throw badRequest('Este link expirou ou já foi usado. Solicite um novo.');
    await users.updatePassword(userId, passwordHash, db);
    await users.deleteUserSessions(userId, null, db);
  });
}
