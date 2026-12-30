import { Search as SearchIcon } from 'lucide-react';
import { AlbumCard } from '../components/AlbumCard.jsx';
import { ARTIST_GRID, ArtistCard } from '../components/ArtistCard.jsx';
import { Pagination } from '../components/Pagination.jsx';
import { SearchForm } from '../components/SearchForm.jsx';
import { SONG_GRID } from '../components/SongCard.jsx';
import { SongRow } from '../components/SongRow.jsx';
import { AsyncContent, EmptyState } from '../components/States.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { useFilters } from '../hooks/useFilters.js';
import { usePageMeta } from '../hooks/usePageMeta.js';
import * as catalog from '../services/catalogService.js';
import { plural } from '../utils/labels.js';

const TYPES = [['all', 'Todas'], ['songs', 'Músicas'], ['artists', 'Artistas'], ['albums', 'Álbuns']];

function Group({ title, show, onMore, children }) {
  return (
    <section className="mt-8 first:mt-0">
      {title && (
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-bold">{title}</h2>
          {show && <button type="button" className="text-sm font-medium text-brand hover:underline" onClick={onMore}>Ver todos</button>}
        </div>
      )}
      {children}
    </section>
  );
}

export default function Search() {
  const { filters, page, update, setPage } = useFilters({ q: '', tipo: 'all' });
  const query = filters.q.trim().slice(0, 100);
  const type = TYPES.some(([id]) => id === filters.tipo) ? filters.tipo : 'all';
  usePageMeta(query ? `Busca: ${query}` : 'Buscar', undefined, { noindex: true });
  const state = useAsync(
    (signal) => (query ? catalog.search({ q: query, type, page, limit: 20 }, signal) : Promise.resolve({ items: null, meta: null })),
    [query, type, page]
  );
  const total = state.data?.meta?.total;
  const all = type === 'all';

  return (
    <div className="container-page py-6 sm:py-8">
      <SearchForm initial={query} autoFocus={!query} />
      <div className="mt-7 flex flex-wrap items-center justify-between gap-2">
        <h1 className="flex items-center gap-3 text-2xl font-bold"><SearchIcon className="h-6 w-6 text-brand" /> Resultados da busca</h1>
        <p className="text-sm text-muted" aria-live="polite">
          {query && total !== undefined && !state.loading && (total === 1 ? 'Foi encontrado 1 resultado' : `Foram encontrados ${plural(total, 'resultado', 'resultados')}`)}
        </p>
      </div>
      <div className="mb-5 mt-4 flex gap-2 overflow-x-auto p-0.5" role="group" aria-label="Filtrar resultados">
        {TYPES.map(([id, label]) => (
          <button key={id} type="button" aria-pressed={type === id} onClick={() => update({ tipo: id })} className={`${type === id ? 'btn-primary' : 'btn-outline'} shrink-0 px-5`}>{label}</button>
        ))}
      </div>
      {!query ? (
        <EmptyState icon={SearchIcon} title="O que você quer tocar hoje?">Busque pelo nome da música, artista, banda, álbum ou gênero.</EmptyState>
      ) : (
        <AsyncContent {...state} isEmpty={(data) => !data.meta?.total} empty={<EmptyState icon={SearchIcon} title={`Nenhum resultado para “${query}”`}>Confira a grafia ou tente um termo mais curto.</EmptyState>}>
          {({ items, meta }) => (
            <>
              {items.songs.length > 0 && (
                <Group title={all && 'Músicas'}><ul className="border-t border-line">{items.songs.map((song) => <SongRow key={song.id} song={song} />)}</ul></Group>
              )}
              <Pagination meta={meta} onChange={setPage} />
              {items.artists.length > 0 && (
                <Group title={all && 'Artistas'} show={meta.counts.artists > items.artists.length} onMore={() => update({ tipo: 'artists' })}>
                  <div className={ARTIST_GRID}>{items.artists.map((artist) => <ArtistCard key={artist.id} artist={artist} />)}</div>
                </Group>
              )}
              {items.albums.length > 0 && (
                <Group title={all && 'Álbuns'} show={meta.counts.albums > items.albums.length} onMore={() => update({ tipo: 'albums' })}>
                  <div className={SONG_GRID}>{items.albums.map((album) => <AlbumCard key={album.id} album={album} />)}</div>
                </Group>
              )}
            </>
          )}
        </AsyncContent>
      )}
    </div>
  );
}
