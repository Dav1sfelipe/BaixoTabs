/** Converte linhas do banco nos objetos publicos da API (site e futuros aplicativos). */

const EMBED_URLS = {
  youtube: (id) => `https://www.youtube-nocookie.com/embed/${id}`,
  vimeo: (id) => `https://player.vimeo.com/video/${id}`
};
const WATCH_URLS = {
  youtube: (id) => `https://www.youtube.com/watch?v=${id}`,
  vimeo: (id) => `https://vimeo.com/${id}`
};

export const toUser = (row) => ({
  id: row.id,
  name: row.name,
  email: row.email,
  role: row.role,
  isActive: row.is_active,
  createdAt: row.created_at,
  ...(row.favorites_count !== undefined && { favoritesCount: row.favorites_count })
});

export const toGenre = (row) => ({
  id: row.id,
  name: row.name,
  slug: row.slug,
  position: row.position,
  ...(row.songs_count !== undefined && { songsCount: row.songs_count })
});

export const toArtist = (row) => ({
  id: row.id,
  name: row.name,
  slug: row.slug,
  bio: row.bio,
  imageUrl: row.image_url,
  genre: row.genre_id ? { id: row.genre_id, name: row.genre_name, slug: row.genre_slug } : null,
  songsCount: row.songs_count ?? 0,
  views: row.views ?? 0
});

export const toAlbum = (row) => ({
  id: row.id,
  title: row.title,
  releaseYear: row.release_year,
  coverUrl: row.cover_url,
  artist: { id: row.artist_id, name: row.artist_name, slug: row.artist_slug },
  songsCount: row.songs_count ?? 0
});

export const toSongSummary = (row) => ({
  id: row.id,
  title: row.title,
  slug: row.slug,
  coverUrl: row.effective_cover_url,
  releaseYear: row.release_year,
  difficulty: row.difficulty,
  tuning: row.tuning,
  key: row.musical_key,
  bpm: row.bpm,
  status: row.status,
  artist: { id: row.artist_id, name: row.artist_name, slug: row.artist_slug },
  album: row.album_id ? { id: row.album_id, title: row.album_title } : null,
  genre: row.genre_id ? { id: row.genre_id, name: row.genre_name, slug: row.genre_slug } : null,
  hasTab: row.has_tab,
  hasLyrics: row.has_lyrics,
  hasVideo: row.has_video,
  views: row.views,
  createdAt: row.created_at
});

export const toSection = (row) => ({
  id: row.id,
  type: row.type,
  label: row.label,
  position: row.position,
  startMs: row.start_ms,
  endMs: row.end_ms,
  lyrics: row.lyrics || '',
  tab: row.tab || ''
});

export const toVideo = (row) =>
  row && {
    provider: row.provider,
    externalId: row.external_id,
    title: row.title,
    isSynced: row.is_synced,
    embedUrl: EMBED_URLS[row.provider](row.external_id),
    watchUrl: WATCH_URLS[row.provider](row.external_id)
  };
