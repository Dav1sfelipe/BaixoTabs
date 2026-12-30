import { Play } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Cover } from './Cover.jsx';
import { FavoriteButton } from './FavoriteButton.jsx';

const Availability = ({ available, children }) => (
  <span className={`chip ${available ? '' : 'border-transparent bg-transparent text-muted/70 line-through'}`} title={available ? `${children} disponível` : `${children} indisponível`}>
    {children}
    {!available && <span className="sr-only"> indisponível</span>}
  </span>
);

export function SongRow({ song }) {
  return (
    <li className="flex items-center gap-3 border-b border-line px-2 py-3 transition last:border-0 hover:bg-surface sm:gap-4 sm:px-3">
      <Link to={`/musicas/${song.slug}`} className="flex min-w-0 flex-1 items-center gap-3 sm:gap-4">
        <Cover src={song.coverUrl} className="h-14 w-14 shrink-0 rounded-lg border border-line sm:h-16 sm:w-16" />
        <span className="flex min-w-0 flex-1 flex-col gap-1.5 lg:flex-row lg:items-center lg:justify-between">
          <span className="min-w-0">
            <span className="block truncate font-semibold">{song.title}</span>
            <span className="block truncate text-sm text-muted">{song.artist.name}{song.album && ` · ${song.album.title}`}</span>
          </span>
          <span className="flex shrink-0 gap-1.5">
            <Availability available={song.hasTab}>Tablatura</Availability>
            <Availability available={song.hasLyrics}>Letra</Availability>
            <Availability available={song.hasVideo}>Vídeo</Availability>
          </span>
        </span>
      </Link>
      <FavoriteButton song={song} />
      <Link to={`/musicas/${song.slug}`} aria-label={`Abrir ${song.title}`} className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand text-brand-ink transition hover:bg-brand-hover sm:flex">
        <Play className="ml-0.5 h-4 w-4 fill-current" />
      </Link>
    </li>
  );
}
