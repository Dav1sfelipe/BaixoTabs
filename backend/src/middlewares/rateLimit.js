import { rateLimit } from 'express-rate-limit';
import { env } from '../config/env.js';

const limiter = (options) =>
  rateLimit({
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    skip: () => env.isTest,
    handler: (req, res) =>
      res.status(429).json({ error: { code: 'TOO_MANY_REQUESTS', message: 'Muitas tentativas. Aguarde alguns minutos.' } }),
    ...options
  });

const minutes = (value) => value * 60 * 1000;

export const apiLimiter = limiter({ windowMs: minutes(15), limit: 1500 });
export const loginLimiter = limiter({ windowMs: minutes(15), limit: 10, skipSuccessfulRequests: true });
export const accountLimiter = limiter({ windowMs: minutes(60), limit: 15 });
