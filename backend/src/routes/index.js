import { Router } from 'express';
import { query } from '../config/database.js';
import { apiLimiter } from '../middlewares/rateLimit.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { adminRoutes } from './adminRoutes.js';
import { authRoutes } from './authRoutes.js';
import { catalogRoutes } from './catalogRoutes.js';

export const apiRoutes = Router()
  .get('/health', asyncHandler(async (req, res) => {
    await query('SELECT 1');
    res.json({ data: { status: 'ok' } });
  }))
  .use(apiLimiter)
  .use('/auth', authRoutes)
  .use('/admin', adminRoutes)
  .use(catalogRoutes);
