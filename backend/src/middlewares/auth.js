import { resolveSession } from '../services/authService.js';
import { ROLES } from '../models/constants.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { forbidden, unauthorized } from '../utils/httpError.js';

const readToken = (req) => /^Bearer (\S+)$/i.exec(req.get('authorization') || '')?.[1];

/** Identifica o usuario quando ha um token valido, sem exigir login. */
export const optionalAuth = asyncHandler(async (req, res, next) => {
  const token = readToken(req);
  if (token) Object.assign(req, await resolveSession(token));
  next();
});

export const requireAuth = asyncHandler(async (req, res, next) => {
  const token = readToken(req);
  const session = token && (await resolveSession(token));
  if (!session) throw unauthorized(token ? 'Sua sessão expirou. Entre novamente.' : undefined);
  Object.assign(req, session);
  next();
});

export const requireAdmin = [
  requireAuth,
  (req, res, next) => next(req.user.role === ROLES.ADMIN ? undefined : forbidden('Área restrita a administradores.'))
];
