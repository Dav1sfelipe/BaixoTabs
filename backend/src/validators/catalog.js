import { z } from 'zod';
import { pagination } from './common.js';
import { DIFFICULTIES } from '../models/constants.js';
import { MAX_SEMITONES, MIN_SEMITONES } from '../utils/music.js';

const slug = z.string().regex(/^[a-z0-9-]{1,100}$/, 'Filtro inválido.').optional();
const text = z.string().trim().max(100).default('');

export const songListQuery = z.object({
  ...pagination(),
  sort: z.enum(['popular', 'recent', 'alpha']).default('popular'),
  genre: slug,
  artist: slug,
  album: z.coerce.number().int().positive().max(2147483647).optional(),
  difficulty: z.enum(DIFFICULTIES).optional(),
  q: text
});
export const songQuery = z.object({
  semitones: z.coerce.number().int().min(MIN_SEMITONES).max(MAX_SEMITONES).default(0)
});
export const artistListQuery = z.object({
  ...pagination(),
  sort: z.enum(['popular', 'alpha']).default('popular'),
  genre: slug,
  q: text
});
export const searchQuery = z.object({
  ...pagination(20),
  q: z.string({ error: 'Digite o que deseja buscar.' }).trim().min(1, 'Digite o que deseja buscar.').max(100),
  type: z.enum(['all', 'songs', 'artists', 'albums']).default('all')
});
