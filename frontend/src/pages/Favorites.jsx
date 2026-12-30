import { Heart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader.jsx';
import { SongRow } from '../components/SongRow.jsx';
import { EmptyState, ErrorState, Spinner } from '../components/States.jsx';
import { useFavorites } from '../contexts/FavoritesContext.jsx';
import { usePageMeta } from '../hooks/usePageMeta.js';
import { plural } from '../utils/labels.js';

export default function Favorites() {
  usePageMeta('Meus favoritos', undefined, { noindex: true });
  const { songs, status, reload } = useFavorites();
  return (
    <div className="container-page py-8 sm:py-10">
      <PageHeader icon={Heart} title="Meus favoritos" subtitle={status === 'ready' ? plural(songs.length, 'música salva', 'músicas salvas') : ' '} />
      {status === 'error' && <ErrorState error={{ message: 'Não foi possível buscar seus favoritos.' }} onRetry={reload} />}
      {(status === 'loading' || status === 'idle') && <Spinner />}
      {status === 'ready' &&
        (songs.length ? (
          <ul className="border-t border-line">{songs.map((song) => <SongRow key={song.id} song={song} />)}</ul>
        ) : (
          <EmptyState icon={Heart} title="Você ainda não salvou músicas" action={<Link to="/musicas" className="btn-primary mt-2">Explorar músicas</Link>}>
            Toque no coração de uma música para encontrá-la aqui depois.
          </EmptyState>
        ))}
    </div>
  );
}
