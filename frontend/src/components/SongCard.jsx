import { Play } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Cover } from './Cover.jsx';

export const SONG_GRID = 'grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5';

export function SongCard({ song }) {
  return (
    <Link to={`/musicas/${song.slug}`} className="card group flex flex-col overflow-hidden transition duration-200 hover:-translate-y-1 hover:border-brand/50">
      <div className="aspect-square overflow-hidden bg-raised">
        <Cover src={song.coverUrl} alt={`Capa de ${song.title}`} className="h-full w-full transition duration-300 group-hover:scale-105" />
      </div>
      <div className="flex flex-1 items-end justify-between gap-2 p-3">
        <div className="min-w-0 self-start">
          <h3 className="line-clamp-2 text-sm font-semibold leading-snug">{song.title}</h3>
          <p className="mt-0.5 truncate text-xs text-muted">{song.artist.name}</p>
        </div>
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-raised text-ink transition group-hover:bg-brand group-hover:text-brand-ink" aria-hidden="true">
          <Play className="ml-0.5 h-3.5 w-3.5 fill-current" />
        </span>
      </div>
    </Link>
  );
}
