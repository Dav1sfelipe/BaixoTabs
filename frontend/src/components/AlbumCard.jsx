import { Link } from 'react-router-dom';
import { plural } from '../utils/labels.js';
import { Cover } from './Cover.jsx';

export function AlbumCard({ album, onSelect }) {
  const content = (
    <>
      <Cover src={album.coverUrl} alt={`Capa de ${album.title}`} className="aspect-square w-full" />
      <div className="p-3 text-left">
        <h3 className="truncate text-sm font-semibold">{album.title}</h3>
        <p className="truncate text-xs text-muted">
          {[onSelect ? null : album.artist.name, album.releaseYear, plural(album.songsCount, 'música', 'músicas')].filter(Boolean).join(' · ')}
        </p>
      </div>
    </>
  );
  const className = 'card block overflow-hidden transition duration-200 hover:-translate-y-1 hover:border-brand/50';
  return onSelect ? (
    <button type="button" className={className} onClick={() => onSelect(album)}>{content}</button>
  ) : (
    <Link to={`/artistas/${album.artist.slug}?aba=musicas&album=${album.id}`} className={className}>{content}</Link>
  );
}
