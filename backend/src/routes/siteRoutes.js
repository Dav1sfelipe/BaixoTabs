import fs from 'node:fs';
import path from 'node:path';
import express, { Router } from 'express';
import { env, ROOT_DIR } from '../config/env.js';
import * as artists from '../repositories/artistRepository.js';
import * as songs from '../repositories/songRepository.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const DIST = path.join(ROOT_DIR, 'frontend', 'dist');

export const siteRoutes = Router();

siteRoutes.get('/sitemap.xml', asyncHandler(async (req, res) => {
  const [songRows, artistRows] = await Promise.all([songs.listForSitemap(), artists.listForSitemap()]);
  const entries = [
    ...['', '/musicas', '/artistas', '/generos', '/sobre'].map((url) => ({ url })),
    ...songRows.map((row) => ({ url: `/musicas/${row.slug}`, date: row.updated_at })),
    ...artistRows.map((row) => ({ url: `/artistas/${row.slug}`, date: row.updated_at }))
  ];
  const body = entries
    .map(({ url, date }) => `<url><loc>${env.appUrl}${url}</loc>${date ? `<lastmod>${date.toISOString()}</lastmod>` : ''}</url>`)
    .join('');
  res.type('application/xml').send(
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${body}</urlset>`
  );
}));

// Depois de "npm run build", a propria API pode servir o site.
if (fs.existsSync(path.join(DIST, 'index.html'))) {
  siteRoutes.use('/assets', express.static(path.join(DIST, 'assets'), { immutable: true, maxAge: '1y', fallthrough: false }));
  siteRoutes.use(express.static(DIST, { index: false, maxAge: '1h' }));
  siteRoutes.get('*', (req, res, next) => {
    if (/^\/(api|uploads|media)\//.test(req.path) || !req.accepts('html')) return next();
    return res.set('Cache-Control', 'no-cache').sendFile(path.join(DIST, 'index.html'));
  });
}
