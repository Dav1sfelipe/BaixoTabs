import { Router } from 'express';
import * as controller from '../controllers/adminController.js';
import { requireAdmin } from '../middlewares/auth.js';
import { uploadImage } from '../middlewares/upload.js';
import { validate } from '../middlewares/validate.js';
import { asyncHandler as handle } from '../utils/asyncHandler.js';
import * as schema from '../validators/admin.js';
import { idParams } from '../validators/common.js';

export const adminRoutes = Router();

// Tudo abaixo desta linha exige um administrador.
adminRoutes.use(requireAdmin);

const withId = (body) => validate({ params: idParams, body });
const onlyId = validate({ params: idParams });

adminRoutes
  .get('/stats', validate({ query: schema.statsQuery }), handle(controller.stats))
  .post('/uploads', uploadImage, handle(controller.upload))
  .post('/tablatures/preview', validate({ body: schema.tablaturePreviewBody }), handle(controller.previewTablature))

  .get('/songs', validate({ query: schema.adminSongsQuery }), handle(controller.listSongs))
  .get('/songs/:id', onlyId, handle(controller.getSong))
  .post('/songs', validate({ body: schema.songBody }), handle(controller.createSong))
  .put('/songs/:id', withId(schema.songBody), handle(controller.updateSong))
  .delete('/songs/:id', onlyId, handle(controller.deleteSong))

  .get('/artists', validate({ query: schema.adminListQuery }), handle(controller.listArtists))
  .post('/artists', validate({ body: schema.artistBody }), handle(controller.createArtist))
  .put('/artists/:id', withId(schema.artistBody), handle(controller.updateArtist))
  .delete('/artists/:id', onlyId, handle(controller.deleteArtist))
  .post('/artists/:id/songs', withId(schema.associateSongBody), handle(controller.associateSong))

  .get('/albums', validate({ query: schema.adminAlbumsQuery }), handle(controller.listAlbums))
  .post('/albums', validate({ body: schema.albumBody }), handle(controller.createAlbum))
  .put('/albums/:id', withId(schema.albumBody), handle(controller.updateAlbum))
  .delete('/albums/:id', onlyId, handle(controller.deleteAlbum))

  .post('/genres', validate({ body: schema.genreBody }), handle(controller.createGenre))
  .put('/genres/:id', withId(schema.genreBody), handle(controller.updateGenre))
  .delete('/genres/:id', onlyId, handle(controller.deleteGenre))

  .get('/users', validate({ query: schema.adminListQuery }), handle(controller.listUsers))
  .patch('/users/:id', withId(schema.userPatchBody), handle(controller.updateUser));
