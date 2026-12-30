import { Disc3, Info, Music2, X } from 'lucide-react';
import { useParams } from 'react-router-dom';
import { AlbumCard } from '../components/AlbumCard.jsx';
import { Cover } from '../components/Cover.jsx';
import { Pagination } from '../components/Pagination.jsx';
import { Select } from '../components/Select.jsx';
import { ShareButton } from '../components/ShareButton.jsx';
import { SONG_GRID, SongCard } from '../components/SongCard.jsx';
import { AsyncContent, CardGridSkeleton, EmptyState } from '../components/States.jsx';
import { Tabs } from '../components/Tabs.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { useFilters } from '../hooks/useFilters.js';
import { usePageMeta } from '../hooks/usePageMeta.js';
import * as catalog from '../services/catalogService.js';
import { plural } from '../utils/labels.js';
import NotFound from './NotFound.jsx';

const TABS = [{ id: 'musicas', label: 'Músicas', icon: Music2 }, { id: 'albuns', label: 'Álbuns', icon: Disc3 }, { id: 'sobre', label: 'Sobre', icon: Info }];

function ArtistSongs({ artist, filters, page, update, setPage }) {
  const state = useAsync(
    (signal) => catalog.getSongs({ artist: artist.slug, album: filters.album || undefined, sort: filters.ordem, page, limit: 20 }, signal),
    [artist.slug, filters.album, filters.ordem, page]
  );
  const album = artist.albums.find((item) => String(item.id) === filters.album);
  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex flex-wrap items-center gap-3 text-xl font-bold">
          {album ? album.title : `Músicas de ${artist.name}`}
          {album && <button type="button" className="chip hover:border-brand" onClick={() => update({ album: '' })}><X className="h-3.5 w-3.5" /> Ver todas</button>}
        </h2>
        <label className="flex items-center gap-3 text-sm text-muted">
          Ordenar por:
          <Select value={filters.ordem} onChange={(event) => update({ ordem: event.target.value })}>
            <option value="popular">Mais acessadas</option>
            <option value="alpha">Ordem alfabética</option>
          </Select>
        </label>
      </div>
      <AsyncContent {...state} skeleton={<CardGridSkeleton count={5} className={SONG_GRID} />} isEmpty={(data) => !data.items.length} empty={<EmptyState title="Nenhuma música publicada ainda" />}>
        {({ items, meta }) => (
          <>
            <div className={SONG_GRID}>{items.map((song) => <SongCard key={song.id} song={song} />)}</div>
            <Pagination meta={meta} onChange={setPage} />
          </>
        )}
      </AsyncContent>
    </>
  );
}

export default function Artist() {
  const { slug } = useParams();
  const state = useAsync((signal) => catalog.getArtist(slug, signal), [slug]);
  const { filters, page, update, setPage } = useFilters({ aba: 'musicas', ordem: 'popular', album: '' });
  const artist = state.data;
  usePageMeta(artist ? `${artist.name}: tablaturas de contrabaixo` : 'Artista', artist?.bio?.slice(0, 155) || undefined);

  if ([400, 404].includes(state.error?.status)) return <NotFound title="Artista não encontrado" />;
  if (!artist) return <div className="container-page py-10"><AsyncContent {...state} /></div>;
  const tab = TABS.some((item) => item.id === filters.aba) ? filters.aba : 'musicas';

  return (
    <>
      <section className="relative overflow-hidden border-b border-line">
        <Cover src={artist.imageUrl} alt={artist.name} artist eager className="absolute inset-0 h-full w-full object-[center_35%] md:left-auto md:w-3/4" />
        <div className="absolute inset-0 bg-gradient-to-t from-canvas via-canvas/70 to-canvas/20 md:bg-gradient-to-r md:from-canvas md:from-25% md:via-canvas/60 md:to-transparent" />
        <div className="container-page relative flex min-h-72 flex-col items-start justify-end gap-3 py-8 sm:min-h-80 sm:justify-center">
          {artist.genre && <span className="chip border-brand/40 text-brand">{artist.genre.name}</span>}
          <h1 className="max-w-xl text-4xl font-bold tracking-tight sm:text-5xl">{artist.name}</h1>
          <p className="text-ink/85">{plural(artist.songsCount, 'música cadastrada', 'músicas cadastradas')}</p>
          <ShareButton title={artist.name} />
        </div>
      </section>
      <div className="container-page">
        <Tabs tabs={TABS} active={tab} onChange={(aba) => update({ aba, album: '' })} label={`Conteúdo de ${artist.name}`} />
        <div id="painel" role="tabpanel" aria-labelledby={`tab-${tab}`} className="py-7">
          {tab === 'musicas' && <ArtistSongs {...{ artist, filters, page, update, setPage }} />}
          {tab === 'albuns' &&
            (artist.albums.length ? (
              <div className={SONG_GRID}>
                {artist.albums.map((album) => <AlbumCard key={album.id} album={album} onSelect={() => update({ aba: 'musicas', album: String(album.id) })} />)}
              </div>
            ) : <EmptyState icon={Disc3} title="Nenhum álbum cadastrado" />)}
          {tab === 'sobre' &&
            (artist.bio ? <p className="max-w-3xl whitespace-pre-line leading-relaxed text-ink/90">{artist.bio}</p> : <EmptyState icon={Info} title="Biografia ainda não cadastrada" />)}
        </div>
      </div>
    </>
  );
}
