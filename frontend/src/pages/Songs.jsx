import { Music2 } from 'lucide-react';
import { PageHeader } from '../components/PageHeader.jsx';
import { Pagination } from '../components/Pagination.jsx';
import { Select } from '../components/Select.jsx';
import { SONG_GRID, SongCard } from '../components/SongCard.jsx';
import { AsyncContent, CardGridSkeleton, EmptyState } from '../components/States.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { useFilters } from '../hooks/useFilters.js';
import { usePageMeta } from '../hooks/usePageMeta.js';
import * as catalog from '../services/catalogService.js';
import { DIFFICULTY, plural } from '../utils/labels.js';

const DEFAULTS = { genero: '', nivel: '', ordem: 'popular' };

export default function Songs() {
  const { filters, page, update, setPage } = useFilters(DEFAULTS);
  const genres = useAsync((signal) => catalog.getGenres(signal), []);
  const state = useAsync(
    (signal) => catalog.getSongs({ genre: filters.genero || undefined, difficulty: filters.nivel || undefined, sort: filters.ordem, page, limit: 20 }, signal),
    [filters.genero, filters.nivel, filters.ordem, page]
  );
  const genre = genres.data?.find((item) => item.slug === filters.genero);
  usePageMeta(genre ? `Músicas de ${genre.name} para contrabaixo` : 'Músicas para contrabaixo', 'Tablaturas e cifras de contrabaixo por gênero e nível de dificuldade.');

  return (
    <div className="container-page py-8 sm:py-10">
      <PageHeader icon={Music2} title={genre ? `Músicas de ${genre.name}` : 'Músicas'} subtitle={state.data ? plural(state.data.meta.total, 'música encontrada', 'músicas encontradas') : ' '}>
        <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto">
          <Select aria-label="Gênero" value={filters.genero} onChange={(event) => update({ genero: event.target.value })}>
            <option value="">Todos os gêneros</option>
            {genres.data?.map((item) => <option key={item.id} value={item.slug}>{item.name}</option>)}
          </Select>
          <Select aria-label="Dificuldade" value={filters.nivel} onChange={(event) => update({ nivel: event.target.value })}>
            <option value="">Todos os níveis</option>
            {Object.entries(DIFFICULTY).map(([value, { label }]) => <option key={value} value={value}>{label}</option>)}
          </Select>
          <Select aria-label="Ordenar por" className="col-span-2" value={filters.ordem} onChange={(event) => update({ ordem: event.target.value })}>
            <option value="popular">Mais acessadas</option>
            <option value="recent">Mais recentes</option>
            <option value="alpha">Ordem alfabética</option>
          </Select>
        </div>
      </PageHeader>
      <AsyncContent
        {...state}
        skeleton={<CardGridSkeleton count={10} className={SONG_GRID} />}
        isEmpty={(data) => !data.items.length}
        empty={
          <EmptyState title="Nenhuma música com esses filtros" action={<button type="button" className="btn-outline mt-2" onClick={() => update(DEFAULTS)}>Limpar filtros</button>}>
            Tente outro gênero ou nível de dificuldade.
          </EmptyState>
        }
      >
        {({ items, meta }) => (
          <>
            <div className={SONG_GRID}>{items.map((song) => <SongCard key={song.id} song={song} />)}</div>
            <Pagination meta={meta} onChange={setPage} />
          </>
        )}
      </AsyncContent>
    </div>
  );
}
