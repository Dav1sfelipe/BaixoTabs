import { Router } from 'express';
import * as controller from '../controllers/catalogController.js';
import { optionalAuth, requireAuth } from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';
import { asyncHandler as handle } from '../utils/asyncHandler.js';
import * as schema from '../validators/catalog.js';
import { idParams, slugParams } from '../validators/common.js';

export const catalogRoutes = Router()
  .get('/songs', validate({ query: schema.songListQuery }), handle(controller.listSongs))
  .get('/songs/:slug', validate({ params: slugParams, query: schema.songQuery }), handle(controller.getSong))
  .post('/songs/:slug/views', optionalAuth, validate({ params: slugParams }), handle(controller.registerView))
  .get('/artists', validate({ query: schema.artistListQuery }), handle(controller.listArtists))
  .get('/artists/:slug', validate({ params: slugParams }), handle(controller.getArtist))
  .get('/genres', handle(controller.listGenres))
  .get('/search', validate({ query: schema.searchQuery }), handle(controller.search))
  .get('/favorites', requireAuth, handle(controller.listFavorites))
  .put('/favorites/:id', requireAuth, validate({ params: idParams }), handle(controller.addFavorite))
  .delete('/favorites/:id', requireAuth, validate({ params: idParams }), handle(controller.removeFavorite));
