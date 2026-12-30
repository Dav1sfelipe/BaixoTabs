import { Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ARTIST_GRID, ArtistCard } from '../components/ArtistCard.jsx';
import { PageHeader } from '../components/PageHeader.jsx';
import { Pagination } from '../components/Pagination.jsx';
import { Select } from '../components/Select.jsx';
import { AsyncContent, CardGridSkeleton, EmptyState } from '../components/States.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { useDebounce } from '../hooks/useDebounce.js';
import { useFilters } from '../hooks/useFilters.js';
import { usePageMeta } from '../hooks/usePageMeta.js';
import * as catalog from '../services/catalogService.js';
import { plural } from '../utils/labels.js';

const DEFAULTS = { nome: '', genero: '', ordem: 'popular' };

export default function Artists() {
  usePageMeta('Artistas e bandas', 'Artistas e bandas com tablaturas de contrabaixo no BaixoTabs.');
  const { filters, page, update, setPage } = useFilters(DEFAULTS);
  const [name, setName] = useState(filters.nome);
  const debounced = useDebounce(name);
  useEffect(() => {
    if (debounced !== filters.nome) update({ nome: debounced });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced]);

  const genres = useAsync((signal) => catalog.getGenres(signal), []);
  const state = useAsync(
    (signal) => catalog.getArtists({ q: filters.nome || undefined, genre: filters.genero || undefined, sort: filters.ordem, page, limit: 24 }, signal),
    [filters.nome, filters.genero, filters.ordem, page]
  );
  return (
    <div className="container-page py-8 sm:py-10">
      <PageHeader icon={Users} title="Artistas" subtitle={state.data ? plural(state.data.meta.total, 'artista encontrado', 'artistas encontrados') : ' '}>
        <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto">
          <input className="field col-span-2 sm:w-52" type="search" aria-label="Filtrar por nome" placeholder="Filtrar por nome" maxLength={100} value={name} onChange={(event) => setName(event.target.value)} />
          <Select aria-label="Gênero" value={filters.genero} onChange={(event) => update({ genero: event.target.value })}>
            <option value="">Todos os gêneros</option>
            {genres.data?.map((item) => <option key={item.id} value={item.slug}>{item.name}</option>)}
          </Select>
          <Select aria-label="Ordenar por" value={filters.ordem} onChange={(event) => update({ ordem: event.target.value })}>
            <option value="popular">Mais populares</option>
            <option value="alpha">Ordem alfabética</option>
          </Select>
        </div>
      </PageHeader>
      <AsyncContent
        {...state}
        skeleton={<CardGridSkeleton count={12} className={ARTIST_GRID} />}
        isEmpty={(data) => !data.items.length}
        empty={<EmptyState icon={Users} title="Nenhum artista encontrado" action={<button type="button" className="btn-outline mt-2" onClick={() => { setName(''); update(DEFAULTS); }}>Limpar filtros</button>} />}
      >
        {({ items, meta }) => (
          <>
            <div className={ARTIST_GRID}>{items.map((artist) => <ArtistCard key={artist.id} artist={artist} />)}</div>
            <Pagination meta={meta} onChange={setPage} />
          </>
        )}
      </AsyncContent>
    </div>
  );
}
