import { Link } from 'react-router-dom';
import { genreIcon } from '../utils/genreIcons.js';
import { plural } from '../utils/labels.js';

export const GENRE_GRID = 'grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-6';

export function GenreCard({ genre }) {
  const Icon = genreIcon(genre.slug);
  return (
    <Link to={`/musicas?genero=${genre.slug}`} className="card group flex items-center gap-3 p-3.5 transition hover:border-brand/50 hover:bg-raised">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand/10 text-brand transition group-hover:bg-brand group-hover:text-brand-ink">
        <Icon className="h-5 w-5" />
      </span>
      <span className="min-w-0">
        <span className="block truncate text-sm font-semibold">{genre.name}</span>
        <span className="block text-xs text-muted">{plural(genre.songsCount, 'música', 'músicas')}</span>
      </span>
    </Link>
  );
}
