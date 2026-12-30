import { Link } from 'react-router-dom';
import { formatNumber, plural } from '../../utils/labels.js';

/** Barras horizontais com o valor escrito ao lado: dispensam eixo e legenda. */
export function TopSongs({ songs }) {
  if (!songs.length) return <p className="py-8 text-center text-sm text-muted">Nenhuma visualização neste período.</p>;
  const max = songs[0].views;
  return (
    <ol className="space-y-3.5">
      {songs.map((song) => (
        <li key={song.id} title={`${song.title}: ${plural(song.views, 'visualização', 'visualizações')}`} className="group">
          <div className="mb-1.5 flex items-baseline justify-between gap-3 text-sm">
            <Link to={`/admin/musicas/${song.id}`} className="min-w-0 truncate hover:text-brand">{song.title} <span className="text-muted">· {song.artist}</span></Link>
            <strong className="tabular-nums">{formatNumber(song.views)}</strong>
          </div>
          <div className="h-2 rounded-r bg-raised/60"><div className="h-2 rounded-r bg-brand transition group-hover:bg-brand-hover" style={{ width: `${(song.views / max) * 100}%` }} /></div>
        </li>
      ))}
    </ol>
  );
}
