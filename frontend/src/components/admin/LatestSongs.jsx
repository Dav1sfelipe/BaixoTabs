import { Link } from 'react-router-dom';
import { formatDate } from '../../utils/labels.js';
import { Cover } from '../Cover.jsx';

export const StatusBadge = ({ status }) => (
  <span className={`chip ${status === 'published' ? 'border-brand/40 text-brand' : 'text-warning'}`}>{status === 'published' ? 'Publicada' : 'Rascunho'}</span>
);

export function LatestSongs({ songs }) {
  if (!songs.length) return <p className="py-8 text-center text-sm text-muted">Nenhuma música cadastrada.</p>;
  return (
    <ul className="divide-y divide-line">
      {songs.map((song) => (
        <li key={song.id}>
          <Link to={`/admin/musicas/${song.id}`} className="flex items-center gap-3 py-2.5 transition hover:text-brand">
            <Cover src={song.coverUrl} className="h-10 w-10 shrink-0 rounded-md" />
            <span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">{song.title}</span><span className="block truncate text-xs text-muted">{song.artist.name} · {formatDate(song.createdAt)}</span></span>
            <StatusBadge status={song.status} />
          </Link>
        </li>
      ))}
    </ul>
  );
}
