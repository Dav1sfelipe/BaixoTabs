import { Router } from 'express';
import * as controller from '../controllers/authController.js';
import { requireAuth } from '../middlewares/auth.js';
import { accountLimiter, loginLimiter } from '../middlewares/rateLimit.js';
import { validate } from '../middlewares/validate.js';
import { asyncHandler as handle } from '../utils/asyncHandler.js';
import * as schema from '../validators/auth.js';

export const authRoutes = Router()
  .post('/register', accountLimiter, validate({ body: schema.registerBody }), handle(controller.register))
  .post('/login', loginLimiter, validate({ body: schema.loginBody }), handle(controller.login))
  .post('/logout', requireAuth, handle(controller.logout))
  .post('/forgot-password', accountLimiter, validate({ body: schema.forgotBody }), handle(controller.forgotPassword))
  .post('/reset-password', accountLimiter, validate({ body: schema.resetBody }), handle(controller.resetPassword))
  .get('/me', requireAuth, handle(controller.me))
  .patch('/me', requireAuth, validate({ body: schema.profileBody }), handle(controller.updateProfile))
  .put('/me/password', requireAuth, loginLimiter, validate({ body: schema.passwordBody }), handle(controller.changePassword));
