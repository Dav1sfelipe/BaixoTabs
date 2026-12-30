import { z } from 'zod';
import { imagePath, line, optionalId, optionalInt, optionalLine, optionalText, pagination, preformatted, requiredId } from './common.js';
import { CONTENT_ORIGINS, DEFAULT_TUNING, DIFFICULTIES, ROLES, SECTION_TYPES, SONG_STATUSES } from '../models/constants.js';
import { isValidTuning, parseTablature } from '../utils/tablature.js';
import { parseVideoUrl } from '../utils/video.js';

const tuning = z.string().default(DEFAULT_TUNING)
  .transform((value) => value.trim().replace(/\s+/g, ' ').replace(/(^| )([a-g])/g, (_, space, note) => space + note.toUpperCase()))
  .refine(isValidTuning, 'Informe de 4 a 6 notas, da corda grave para a aguda. Ex.: E A D G.');

const timeMs = optionalInt(0, 36000000, 'Tempo');

const section = z.object({
  type: z.enum(SECTION_TYPES, { error: 'Selecione o tipo do trecho.' }),
  label: optionalLine(60),
  startMs: timeMs,
  endMs: timeMs,
  lyrics: preformatted(8000),
  tab: preformatted(20000)
}).superRefine((value, ctx) => {
  if (value.endMs !== null && value.startMs === null) {
    ctx.addIssue({ code: 'custom', path: ['startMs'], message: 'Informe também o início do trecho.' });
  } else if (value.endMs !== null && value.endMs <= value.startMs) {
    ctx.addIssue({ code: 'custom', path: ['endMs'], message: 'O fim deve ser depois do início.' });
  }
});

const video = z.object({
  url: optionalLine(300),
  title: optionalLine(140),
  isSynced: z.boolean().default(false)
}).nullish().transform((value, ctx) => {
  if (!value?.url) return null;
  const parsed = parseVideoUrl(value.url);
  if (!parsed) {
    ctx.addIssue({ code: 'custom', path: ['url'], message: 'Use um link válido do YouTube ou do Vimeo.' });
    return z.NEVER;
  }
  return { ...parsed, title: value.title, isSynced: value.isSynced };
});

export const songBody = z.object({
  title: line(140, 'Informe o nome da música.'),
  artistId: requiredId('Selecione o artista.'),
  albumId: optionalId,
  genreId: optionalId,
  coverUrl: imagePath,
  releaseYear: optionalInt(1900, 2100, 'Ano'),
  tuning,
  key: z.preprocess((value) => value || null, z.string().regex(/^[A-G][#b]?m?$/, 'Tonalidade inválida.').nullable()),
  bpm: optionalInt(20, 400, 'BPM'),
  difficulty: z.enum(DIFFICULTIES, { error: 'Selecione a dificuldade.' }),
  status: z.enum(SONG_STATUSES).default('draft'),
  contentOrigin: z.preprocess((value) => value || null, z.enum(CONTENT_ORIGINS).nullable()),
  rightsNote: optionalText(500),
  video,
  sections: z.array(section).max(40, 'Use no máximo 40 trechos.').default([])
}).superRefine((song, ctx) => {
  if (song.status === 'published' && !song.contentOrigin) {
    ctx.addIssue({ code: 'custom', path: ['contentOrigin'], message: 'Declare a origem do conteúdo para publicar.' });
  }
  if (song.video?.isSynced && !song.sections.some((item) => item.startMs !== null)) {
    ctx.addIssue({ code: 'custom', path: ['video', 'isSynced'], message: 'Cadastre o tempo de início dos trechos para sincronizar.' });
  }
  let previousStart = -1;
  song.sections.forEach((item, index) => {
    if (item.startMs !== null) {
      if (item.startMs <= previousStart) {
        ctx.addIssue({ code: 'custom', path: ['sections', index, 'startMs'], message: 'O início deve ser depois do trecho anterior.' });
      }
      previousStart = item.startMs;
    }
    if (!item.tab) return;
    const { errors } = parseTablature(item.tab, song.tuning);
    if (errors.length) ctx.addIssue({ code: 'custom', path: ['sections', index, 'tab'], message: errors.slice(0, 3).join(' ') });
  });
}).transform((song) => ({
  ...song,
  sections: song.sections.map((item) => ({ ...item, tab: item.tab && parseTablature(item.tab, song.tuning).content }))
}));

export const tablaturePreviewBody = z.object({ tuning, tab: preformatted(20000) });
export const artistBody = z.object({
  name: line(120, 'Informe o nome do artista.'),
  bio: optionalText(4000),
  imageUrl: imagePath,
  genreId: optionalId
});
export const albumBody = z.object({
  title: line(140, 'Informe o nome do álbum.'),
  artistId: requiredId('Selecione o artista.'),
  releaseYear: optionalInt(1900, 2100, 'Ano'),
  coverUrl: imagePath
});
export const genreBody = z.object({ name: line(40, 'Informe o nome do gênero.') });
export const associateSongBody = z.object({ songId: requiredId('Selecione a música.') });
export const userPatchBody = z.object({ role: z.enum(Object.values(ROLES)).optional(), isActive: z.boolean().optional() })
  .refine((value) => value.role !== undefined || value.isActive !== undefined, 'Nada para alterar.');

export const adminListQuery = z.object({ ...pagination(20, 200), q: z.string().trim().max(100).default('') });
export const adminSongsQuery = adminListQuery.extend({ status: z.enum(SONG_STATUSES).optional(), artistId: optionalId });
export const adminAlbumsQuery = adminListQuery.extend({ artistId: optionalId });
export const statsQuery = z.object({ days: z.coerce.number().refine((days) => [7, 30, 90].includes(days), 'Período inválido.').default(30) });
