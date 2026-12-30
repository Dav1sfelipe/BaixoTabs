import { Activity, CalendarDays, Disc3, Gauge, Guitar, KeyRound, Music2, ShieldCheck, Tag, UserRound } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CONTENT_ORIGINS, DIFFICULTY, formatNumber, tuningLabel } from '../../utils/labels.js';

export function infoItems(song, full = false) {
  return [
    [UserRound, 'Artista', <Link key="artist" className="hover:text-brand hover:underline" to={`/artistas/${song.artist.slug}`}>{song.artist.name}</Link>],
    song.album && [Disc3, 'Álbum', song.album.title],
    song.genre && [Tag, 'Gênero', <Link key="genre" className="hover:text-brand hover:underline" to={`/musicas?genero=${song.genre.slug}`}>{song.genre.name}</Link>],
    song.releaseYear && [CalendarDays, 'Ano', song.releaseYear],
    ...(full
      ? [
          [Guitar, 'Afinação', tuningLabel(song.tuning)],
          song.key && [KeyRound, 'Tom original', song.key],
          song.bpm && [Activity, 'Andamento', `${song.bpm} BPM`],
          [Gauge, 'Dificuldade', DIFFICULTY[song.difficulty].label],
          [Music2, 'Visualizações', formatNumber(song.views)],
          [ShieldCheck, 'Origem do conteúdo', [CONTENT_ORIGINS[song.contentOrigin], song.rightsNote].filter(Boolean).join('. ')]
        ]
      : [])
  ].filter(Boolean);
}

export function InfoList({ items, className = '' }) {
  return (
    <dl className={className}>
      {items.map(([Icon, label, value]) => (
        <div key={label} className="flex items-start gap-3.5">
          <Icon className="mt-0.5 h-5 w-5 shrink-0 text-brand" />
          <div className="min-w-0"><dt className="text-xs text-muted">{label}</dt><dd className="text-sm font-medium">{value}</dd></div>
        </div>
      ))}
    </dl>
  );
}
