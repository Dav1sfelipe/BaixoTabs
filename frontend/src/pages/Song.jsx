import { Activity, Clapperboard, FileMusic, Gauge, Guitar, Info, KeyRound, LoaderCircle, Printer, Shuffle, Star } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { Cover } from '../components/Cover.jsx';
import { FavoriteButton } from '../components/FavoriteButton.jsx';
import { Select } from '../components/Select.jsx';
import { ShareButton } from '../components/ShareButton.jsx';
import { AsyncContent, EmptyState, Skeleton } from '../components/States.jsx';
import { Tabs } from '../components/Tabs.jsx';
import { SectionView } from '../components/song/SectionView.jsx';
import { FONT, SheetToolbar } from '../components/song/SheetToolbar.jsx';
import { InfoList, infoItems } from '../components/song/SongInfo.jsx';
import { TransposePanel } from '../components/song/TransposePanel.jsx';
import { VideoPlayer } from '../components/song/VideoPlayer.jsx';
import { useFavorites } from '../contexts/FavoritesContext.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { useAutoScroll } from '../hooks/useAutoScroll.js';
import { usePageMeta } from '../hooks/usePageMeta.js';
import { useStoredState } from '../hooks/useStoredState.js';
import * as catalog from '../services/catalogService.js';
import { DIFFICULTY, tuningLabel } from '../utils/labels.js';
import NotFound from './NotFound.jsx';

function Fact({ icon: Icon, label, children }) {
  return (
    <div className="rounded-lg border border-line bg-surface px-3 py-2">
      <dt className="flex items-center gap-1.5 text-xs text-muted"><Icon className="h-3.5 w-3.5" />{label}</dt>
      <dd className="mt-0.5 text-sm font-semibold">{children}</dd>
    </div>
  );
}

function FavoriteCallout({ song }) {
  const { isFavorite, toggle } = useFavorites();
  const active = isFavorite(song.id);
  return (
    <button type="button" onClick={() => toggle(song)} aria-pressed={active} className="mt-5 flex w-full items-center gap-3.5 border-t border-line pt-5 text-left text-xs leading-relaxed text-muted transition hover:text-ink">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-brand text-brand"><Star className={`h-5 w-5 ${active ? 'fill-brand' : ''}`} /></span>
      {active ? 'Nos seus favoritos. Toque para remover.' : 'Adicione aos seus favoritos e acesse rapidamente!'}
    </button>
  );
}

/** Trecho em execucao, usando somente as marcacoes cadastradas. */
function findActiveSection(sections, time) {
  if (time === null) return null;
  const timed = sections.filter((section) => section.startMs !== null);
  const index = timed.findLastIndex((section) => section.startMs <= time);
  const current = timed[index];
  return current && (current.endMs === null || time < current.endMs) ? current.id : null;
}

export default function Song() {
  const { slug } = useParams();
  const [params, setParams] = useSearchParams();
  const requested = Number.parseInt(params.get('tom'), 10) || 0;
  const semitones = Math.min(6, Math.max(-5, requested));
  const state = useAsync((signal) => catalog.getSong(slug, semitones, signal), [slug, semitones]);
  const song = state.data?.slug === slug ? state.data : null;

  const [tab, setTab] = useState('tablatura');
  const [fontSize, setFontSize] = useStoredState('baixotabs.fonte', FONT.initial);
  const [showChords, setShowChords] = useStoredState('baixotabs.cifras', true);
  const [speed, setSpeed] = useStoredState('baixotabs.velocidade', 3);
  const [scrolling, setScrolling] = useState(false);
  const [follow, setFollow] = useState(true);
  const [time, setTime] = useState(null);
  const player = useRef(null);
  const sectionRefs = useRef({});

  usePageMeta(
    song ? `${song.title}, de ${song.artist.name}: tablatura de contrabaixo` : 'Música',
    song ? `Tablatura de contrabaixo de ${song.title} (${song.artist.name}), afinação ${song.tuning}, nível ${DIFFICULTY[song.difficulty].label.toLowerCase()}.` : undefined
  );

  useEffect(() => {
    setTab('tablatura');
    setScrolling(false);
    setTime(null);
  }, [slug]);
  const songId = song?.id;
  useEffect(() => {
    // Falhar na contagem nao atrapalha a leitura.
    if (songId) catalog.registerView(slug).catch(() => {});
  }, [songId, slug]);

  const stopScrolling = useCallback(() => setScrolling(false), []);
  useAutoScroll(scrolling && tab === 'tablatura', speed, stopScrolling);

  const synced = Boolean(song?.video?.isSynced && song.sections.some((section) => section.startMs !== null));
  const activeId = useMemo(() => (synced && song ? findActiveSection(song.sections, time) : null), [synced, song, time]);
  useEffect(() => {
    if (activeId && follow && !scrolling && tab === 'tablatura') {
      const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
      sectionRefs.current[activeId]?.scrollIntoView({ behavior, block: 'start' });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeId]);

  if ([400, 404].includes(state.error?.status)) return <NotFound title="Música não encontrada" />;
  if (!song) {
    return (
      <div className="container-page py-8">
        <AsyncContent {...state} data={null} skeleton={<div role="status" aria-label="Carregando música" className="space-y-6"><Skeleton className="h-48" /><Skeleton className="h-12" /><Skeleton className="h-96" /></div>} />
      </div>
    );
  }

  const transpose = (value) => setParams(value ? { tom: value } : {}, { replace: true, preventScrollReset: true });
  const print = () => {
    // A impressao usa sempre a aba da tablatura.
    flushSync(() => setTab('tablatura'));
    window.print();
  };
  const seek = (ms) => player.current?.seek(ms);
  const { options } = song.transposition;
  const tabs = [
    { id: 'tablatura', label: 'Letra e Tablatura', icon: FileMusic },
    { id: 'video', label: 'Vídeo', icon: Clapperboard },
    { id: 'informacoes', label: 'Informações', icon: Info },
    ...(song.hasTab || song.key ? [{ id: 'transposicao', label: 'Transposição', icon: Shuffle }] : [])
  ];

  // O player e um unico elemento em todas as abas: so a grade muda, sem interromper o video.
  const showVideo = tab === 'video';
  const videoArea = showVideo
    ? 'row-start-3 lg:col-span-2 max-w-4xl'
    : `${song.video ? '' : 'hidden lg:block'} row-start-2 lg:col-start-2 lg:row-start-1`;

  return (
    <div className="container-page grid grid-cols-1 gap-x-8 py-6 sm:py-8 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className={`row-start-1 min-w-0 ${showVideo ? 'lg:col-span-2' : ''}`}>
        <div className="flex gap-4 sm:gap-6">
          <Cover src={song.coverUrl} alt={`Capa de ${song.title}`} eager className="no-print h-24 w-24 shrink-0 rounded-xl border border-line sm:h-44 sm:w-44" />
          <div className="print-plain min-w-0">
            <h1 className="text-2xl font-bold leading-tight tracking-tight sm:text-3xl">{song.title}</h1>
            <p className="mt-1.5 text-muted">
              <Link to={`/artistas/${song.artist.slug}`} className="hover:text-brand hover:underline">{song.artist.name}</Link>
              {song.releaseYear && ` · ${song.releaseYear}`}
              {song.genre && ` · ${song.genre.name}`}
            </p>
            <dl className="mt-4 flex flex-wrap gap-2">
              <Fact icon={Guitar} label="Afinação">{tuningLabel(song.tuning)}</Fact>
              {song.transposition.key && <Fact icon={KeyRound} label="Tom">{song.transposition.key}</Fact>}
              {song.bpm && <Fact icon={Activity} label="BPM">{song.bpm}</Fact>}
              <Fact icon={Gauge} label="Dificuldade"><span className={DIFFICULTY[song.difficulty].color}>{DIFFICULTY[song.difficulty].label}</span></Fact>
            </dl>
          </div>
        </div>
        <div className="no-print mt-5 flex flex-wrap gap-2 sm:gap-3">
          <FavoriteButton song={song} withLabel />
          <ShareButton title={`${song.title}, ${song.artist.name}`} />
          <button type="button" className="btn-outline" onClick={print}><Printer className="h-4 w-4" /> Imprimir</button>
        </div>
      </div>

      <div className={`no-print mt-6 min-w-0 ${showVideo ? '' : 'lg:mt-0'} ${videoArea}`}>
        <VideoPlayer key={song.id} ref={player} video={song.video} coverUrl={song.coverUrl} title={song.title} onTime={setTime} />
        {showVideo && song.video && (
          <p className="mt-3 text-sm text-muted">
            {synced ? 'As marcações de tempo deste vídeo destacam o trecho atual na aba Letra e Tablatura.' : 'Este vídeo não possui marcações de tempo, por isso a tablatura não é destacada durante a reprodução.'}
          </p>
        )}
      </div>

      <Tabs tabs={tabs} active={tab} onChange={setTab} label="Conteúdo da música" className={`no-print mt-6 min-w-0 lg:col-span-2 ${showVideo ? 'row-start-2' : 'row-start-3 lg:row-start-2'}`} />

      {!showVideo && (
        <div id="painel" role="tabpanel" aria-labelledby={`tab-${tab}`} className={`row-start-4 min-w-0 lg:row-start-3 ${tab === 'tablatura' ? '' : 'pt-6 lg:col-span-2'}`}>
          {tab === 'tablatura' && (
            <>
              <SheetToolbar {...{ fontSize, setFontSize, scrolling, setScrolling, speed, setSpeed, showChords, setShowChords, follow, setFollow }} canFollow={synced} />
              <div className={`print-plain space-y-4 py-5 transition-opacity ${state.loading ? 'opacity-50' : ''}`} aria-busy={state.loading}>
                {song.sections.map((section) => (
                  <SectionView
                    key={section.id}
                    ref={(node) => { sectionRefs.current[section.id] = node; }}
                    {...{ section, showChords, fontSize }}
                    active={section.id === activeId}
                    onSeek={synced ? seek : undefined}
                  />
                ))}
                {!song.sections.length && <EmptyState icon={FileMusic} title="Tablatura ainda não disponível">Esta música ainda não tem trechos cadastrados.</EmptyState>}
              </div>
            </>
          )}
          {tab === 'informacoes' && <div className="card p-5 sm:p-6"><h2 className="mb-5 text-lg font-bold">Informações da música</h2><InfoList items={infoItems(song, true)} className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" /></div>}
          {tab === 'transposicao' && <TransposePanel transposition={song.transposition} tuning={song.tuning} onChange={transpose} busy={state.loading} />}
        </div>
      )}

      {tab === 'tablatura' && (
        <aside className="no-print row-start-5 min-w-0 lg:col-start-2 lg:row-start-3">
          <div className="space-y-4 lg:sticky lg:top-24 lg:pt-3">
            <label className="flex items-center justify-between gap-3 text-sm text-muted lg:justify-end">
              <span className="flex items-center gap-2">{state.loading && <LoaderCircle className="h-4 w-4 animate-spin text-brand" />} Tom:</span>
              <Select className="w-40" value={song.transposition.semitones} onChange={(event) => transpose(Number(event.target.value))}>
                {options.map((option) => (
                  <option key={option.semitones} value={option.semitones}>
                    {option.key ?? (option.semitones > 0 ? `+${option.semitones}` : option.semitones)}{option.semitones === 0 ? ' (original)' : ''}
                  </option>
                ))}
              </Select>
            </label>
            <div className="card p-5">
              <h2 className="mb-4 font-bold">Informações da Música</h2>
              <InfoList items={infoItems(song)} className="space-y-4" />
              <FavoriteCallout song={song} />
            </div>
          </div>
        </aside>
      )}
    </div>
  );
}
