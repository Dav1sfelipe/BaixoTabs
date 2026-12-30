import { LayoutGrid } from 'lucide-react';
import { GenreCard } from '../components/GenreCard.jsx';
import { PageHeader } from '../components/PageHeader.jsx';
import { AsyncContent, EmptyState } from '../components/States.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { usePageMeta } from '../hooks/usePageMeta.js';
import * as catalog from '../services/catalogService.js';

export default function Genres() {
  usePageMeta('Gêneros musicais', 'Navegue pelas tablaturas de contrabaixo por gênero: rock, pop, gospel, MPB, metal, reggae, funk, jazz, blues e mais.');
  const state = useAsync((signal) => catalog.getGenres(signal), []);
  return (
    <div className="container-page py-8 sm:py-10">
      <PageHeader icon={LayoutGrid} title="Gêneros musicais" subtitle="Escolha um estilo e veja as linhas de baixo disponíveis." />
      <AsyncContent {...state} isEmpty={(data) => !data.length} empty={<EmptyState title="Nenhum gênero cadastrado" />}>
        {(genres) => <div className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">{genres.map((genre) => <GenreCard key={genre.id} genre={genre} />)}</div>}
      </AsyncContent>
    </div>
  );
}
