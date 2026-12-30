import { Link } from 'react-router-dom';
import { plural } from '../utils/labels.js';
import { Cover } from './Cover.jsx';

export const ARTIST_GRID = 'grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-6';

export function ArtistCard({ artist }) {
  return (
    <Link to={`/artistas/${artist.slug}`} className="card group flex flex-col items-center gap-3 p-4 text-center transition duration-200 hover:-translate-y-1 hover:border-brand/50">
      <Cover src={artist.imageUrl} artist className="aspect-square w-full max-w-32 rounded-full border border-line transition group-hover:border-brand" />
      <div className="min-w-0 max-w-full">
        <h3 className="truncate text-sm font-semibold">{artist.name}</h3>
        <p className="text-xs text-muted">{plural(artist.songsCount, 'música', 'músicas')}</p>
      </div>
    </Link>
  );
}
