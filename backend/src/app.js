import path from 'node:path';
import compression from 'compression';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { BACKEND_DIR, env } from './config/env.js';
import { errorHandler, notFoundHandler } from './middlewares/errorHandler.js';
import { apiRoutes } from './routes/index.js';
import { siteRoutes } from './routes/siteRoutes.js';

export function createApp() {
  const app = express();
  app.set('trust proxy', env.trustProxy);
  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
      // O player do YouTube exige receber a origem da pagina.
      referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
      contentSecurityPolicy: {
        directives: {
          scriptSrc: ["'self'", 'https://www.youtube.com'],
          styleSrc: ["'self'", "'unsafe-inline'"],
          fontSrc: ["'self'", 'data:'],
          imgSrc: ["'self'", 'data:', 'blob:', 'https://i.ytimg.com'],
          frameSrc: ['https://www.youtube-nocookie.com', 'https://player.vimeo.com'],
          connectSrc: ["'self'", 'https://vimeo.com'],
          upgradeInsecureRequests: env.appUrl.startsWith('https:') ? [] : null
        }
      }
    })
  );
  app.use(compression());
  app.use(cors({ origin: env.corsOrigins }));
  app.use(express.json({ limit: '1mb' }));

  const files = { index: false, maxAge: '7d' };
  app.use('/uploads', express.static(env.uploadsDir, files));
  app.use('/media', express.static(path.join(BACKEND_DIR, 'media'), files));

  app.use('/api/v1', apiRoutes);
  app.use(siteRoutes);
  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
