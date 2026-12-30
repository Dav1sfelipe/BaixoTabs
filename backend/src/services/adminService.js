import { withTransaction } from '../config/database.js';
import { ROLES } from '../models/constants.js';
import { toSongSummary, toUser } from '../models/serializers.js';
import * as songs from '../repositories/songRepository.js';
import * as stats from '../repositories/statsRepository.js';
import * as users from '../repositories/userRepository.js';
import { conflict, notFound } from '../utils/httpError.js';
import { toLikeTerms } from '../utils/search.js';

export async function getStats(days) {
  const [totals, dailyViews, userGrowth, topSongs, latest] = await Promise.all([
    stats.totals(),
    stats.dailyViews(days),
    stats.userGrowth(days),
    stats.topSongs(days),
    songs.list({ status: null, sort: 'recent', limit: 6 })
  ]);
  return { days, totals, dailyViews, userGrowth, topSongs, latestSongs: latest.rows.map(toSongSummary) };
}

export async function listUsers({ q, page, limit }) {
  const { rows, total } = await users.list({ terms: toLikeTerms(q), page, limit });
  return { items: rows.map(toUser), total };
}

export async function updateUserAccess(currentUserId, id, changes) {
  if (currentUserId === id) throw conflict('Você não pode alterar o seu próprio acesso.');
  return withTransaction(async (db) => {
    const admins = await users.lockActiveAdmins(db);
    const losesAdmin = changes.isActive === false || (changes.role && changes.role !== ROLES.ADMIN);
    if (losesAdmin && admins.length === 1 && admins[0] === id) throw conflict('A plataforma precisa de ao menos um administrador ativo.');
    await users.updateAccess(db, id, changes);
    const user = await users.findById(id, db);
    if (!user) throw notFound('Usuário não encontrado.');
    if (changes.isActive === false) await users.deleteUserSessions(id, null, db);
    return toUser(user);
  });
}
