/** Carrega o conteudo de demonstracao. Pode ser executado novamente sem duplicar nada. */
import fs from 'node:fs/promises';
import path from 'node:path';
import { pool, query } from '../src/config/database.js';
import { BACKEND_DIR, env } from '../src/config/env.js';
import * as albums from '../src/repositories/albumRepository.js';
import * as artists from '../src/repositories/artistRepository.js';
import * as genres from '../src/repositories/genreRepository.js';
import { createSong } from '../src/services/songService.js';
import { slugify } from '../src/utils/slug.js';
import { songBody } from '../src/validators/admin.js';
import { artistArt, coverArt } from './artwork.js';
import { buildLyrics, buildTab, countBars } from './bassline.js';
import { ensureAdmin } from './create-admin.js';
import { ALBUMS, ARTISTS, SONGS } from './demo-data.js';

const MEDIA_DIR = path.join(BACKEND_DIR, 'media', 'demo');

async function saveArt(name, svg) {
  await fs.mkdir(MEDIA_DIR, { recursive: true });
  await fs.writeFile(path.join(MEDIA_DIR, `${name}.svg`), svg);
  return `/media/demo/${name}.svg`;
}

function buildSections({ sections, groove, tuning = 'E A D G', bpm, timed }) {
  const barMs = (4 * 60000) / bpm;
  let clock = 0;
  return sections.map((section) => {
    const startMs = Math.round(clock);
    clock += countBars(section.chords) * barMs;
    return {
      type: section.type,
      label: section.label,
      lyrics: buildLyrics(section.chords, section.lyrics),
      tab: buildTab(section.chords, groove, tuning),
      ...(timed && { startMs, endMs: Math.round(clock) })
    };
  });
}

const albumOf = (song) => ALBUMS.find((album) => album.title === song.album);

export async function seedCatalog() {
  const genreIds = Object.fromEntries((await genres.list()).map((genre) => [genre.slug, genre.id]));
  const artistIds = {};
  for (const artist of ARTISTS) {
    const slug = slugify(artist.name);
    const imageUrl = await saveArt(`artista-${slug}`, artistArt(artist));
    const existing = await artists.findBySlug(slug);
    artistIds[artist.name] =
      existing?.id ?? (await artists.insert({ name: artist.name, bio: artist.bio, imageUrl, genreId: genreIds[artist.genre] ?? null }, slug));
  }
  const albumIds = {};
  for (const album of ALBUMS) {
    const coverUrl = await saveArt(`capa-${slugify(album.title)}`, coverArt(album));
    const artistId = artistIds[album.artist];
    const { rows } = await query('SELECT id FROM albums WHERE artist_id = $1 AND title = $2', [artistId, album.title]);
    albumIds[album.title] = rows[0]?.id ?? (await albums.insert({ title: album.title, artistId, releaseYear: album.year, coverUrl }));
  }
  let created = 0;
  // Alterna os artistas; a ordem inversa deixa o primeiro da lista como o mais recente.
  const turn = (song) => SONGS.filter((item) => albumOf(item).artist === albumOf(song).artist).indexOf(song);
  for (const song of [...SONGS].sort((a, b) => turn(a) - turn(b)).reverse()) {
    const album = albumOf(song);
    const { rowCount } = await query('SELECT 1 FROM songs WHERE title = $1 AND artist_id = $2', [song.title, artistIds[album.artist]]);
    if (rowCount) continue;
    const videoUrl = song.video && (song.video.provider === 'vimeo' ? `https://vimeo.com/${song.video.externalId}` : `https://youtu.be/${song.video.externalId}`);
    await createSong(
      songBody.parse({
        title: song.title,
        artistId: artistIds[album.artist],
        albumId: albumIds[song.album],
        genreId: genreIds[song.genre],
        coverUrl: song.art && (await saveArt(`capa-${slugify(song.title)}`, coverArt({ ...song, ...song.art, artist: album.artist }))),
        releaseYear: album.year,
        tuning: song.tuning,
        key: song.key,
        bpm: song.bpm,
        difficulty: song.difficulty,
        status: 'published',
        contentOrigin: 'original',
        rightsNote: 'Composição fictícia criada para demonstração do BaixoTabs.',
        video: song.video && { url: videoUrl, title: song.video.title, isSynced: Boolean(song.timed) },
        sections: buildSections(song)
      })
    );
    created += 1;
  }
  return created;
}

if (process.argv[1]?.endsWith('seed.js')) {
  try {
    console.log(`[seed] ${await seedCatalog()} músicas de demonstração adicionadas.`);
    if (env.admin.email && env.admin.password) console.log(`[seed] ${await ensureAdmin(env.admin)}`);
    else console.log('[seed] Nenhum administrador criado: use "npm run create-admin".');
  } catch (error) {
    console.error('[seed] Falhou:', error.issues ?? error);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}
