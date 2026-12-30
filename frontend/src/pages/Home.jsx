import { ArrowRight, Clock, Flame, LayoutGrid, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import heroBanner from '../assets/hero-banner.webp';
import { ARTIST_GRID, ArtistCard } from '../components/ArtistCard.jsx';
import { GENRE_GRID, GenreCard } from '../components/GenreCard.jsx';
import { SearchForm } from '../components/SearchForm.jsx';
import { SONG_GRID, SongCard } from '../components/SongCard.jsx';
import { AsyncContent, CardGridSkeleton, EmptyState } from '../components/States.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { usePageMeta } from '../hooks/usePageMeta.js';
import * as catalog from '../services/catalogService.js';

function Section({ icon: Icon, title, more = 'Ver todas', to, state, grid, children }) {
  return (
    <section className="mt-10 sm:mt-12">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="flex items-center gap-2.5 text-lg font-bold sm:text-xl"><Icon className="h-5 w-5 text-brand" />{title}</h2>
        <Link to={to} className="flex items-center gap-1.5 text-sm font-medium text-brand hover:underline">{more} <ArrowRight className="h-4 w-4" /></Link>
      </div>
      <AsyncContent
        {...state}
        skeleton={<CardGridSkeleton count={5} className={grid} />}
        isEmpty={(data) => !data.length}
        empty={<EmptyState title="Nada por aqui ainda">Os conteúdos aparecem assim que forem publicados.</EmptyState>}
      >
        {(items) => <div className={grid}>{items.map(children)}</div>}
      </AsyncContent>
    </section>
  );
}

const items = (promise) => promise.then((result) => result.items);

export default function Home() {
  usePageMeta();
  const popular = useAsync((signal) => items(catalog.getSongs({ sort: 'popular', limit: 5 }, signal)), []);
  const recent = useAsync((signal) => items(catalog.getSongs({ sort: 'recent', limit: 5 }, signal)), []);
  const genres = useAsync((signal) => catalog.getGenres(signal), []);
  const artists = useAsync((signal) => items(catalog.getArtists({ sort: 'popular', limit: 6 }, signal)), []);

  return (
    <>
      <section className="relative overflow-hidden border-b border-line">
        <img src={heroBanner} alt="" fetchpriority="high" className="absolute inset-0 h-full w-full object-cover object-[72%_center]" />
        <div className="absolute inset-0 bg-gradient-to-r from-canvas via-canvas/85 to-canvas/30 sm:via-canvas/75 sm:to-transparent" />
        <div className="container-page relative py-14 sm:py-20 lg:py-24">
          <h1 className="max-w-xl text-4xl font-bold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">
            Sua plataforma de cifras para <span className="text-brand">contrabaixo!</span>
          </h1>
          <p className="mt-4 max-w-md leading-relaxed text-ink/85 sm:text-lg">Encontre tablaturas, cifras, letras e vídeos das suas músicas favoritas.</p>
          <SearchForm className="mt-7 max-w-xl" />
        </div>
      </section>
      <div className="container-page">
        <Section icon={Flame} title="Mais acessadas" to="/musicas?ordem=popular" state={popular} grid={SONG_GRID}>
          {(song) => <SongCard key={song.id} song={song} />}
        </Section>
        <Section icon={Clock} title="Adicionadas recentemente" to="/musicas?ordem=recent" state={recent} grid={SONG_GRID}>
          {(song) => <SongCard key={song.id} song={song} />}
        </Section>
        <Section icon={LayoutGrid} title="Gêneros musicais" more="Ver todos" to="/generos" state={genres} grid={GENRE_GRID}>
          {(genre) => <GenreCard key={genre.id} genre={genre} />}
        </Section>
        <Section icon={Users} title="Artistas populares" more="Ver todos" to="/artistas" state={artists} grid={ARTIST_GRID}>
          {(artist) => <ArtistCard key={artist.id} artist={artist} />}
        </Section>
      </div>
    </>
  );
}
