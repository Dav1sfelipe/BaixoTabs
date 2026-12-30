import { CirclePlay, ExternalLink, VideoOff } from 'lucide-react';
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { Cover } from '../Cover.jsx';

let youtubeApi;
/** API oficial do YouTube, baixada somente quando alguem abre um video. */
function loadYouTube() {
  youtubeApi ??= new Promise((resolve, reject) => {
    if (window.YT?.Player) return resolve(window.YT);
    window.onYouTubeIframeAPIReady = () => resolve(window.YT);
    const script = Object.assign(document.createElement('script'), { src: 'https://www.youtube.com/iframe_api', async: true });
    script.onerror = () => {
      youtubeApi = null;
      reject(new Error('YouTube indisponível'));
    };
    return document.head.append(script);
  });
  return youtubeApi;
}

/** Cada adaptador informa a posicao em ms e aceita seek(ms). */
async function connectYouTube(host, video, { onTime, onError }, startMs) {
  const YT = await loadYouTube();
  let timer;
  const target = host.appendChild(document.createElement('div'));
  const player = new YT.Player(target, {
    host: 'https://www.youtube-nocookie.com',
    videoId: video.externalId,
    width: '100%',
    height: '100%',
    playerVars: { autoplay: 1, rel: 0, playsinline: 1, start: Math.floor(startMs / 1000) },
    events: {
      onStateChange: ({ data }) => {
        clearInterval(timer);
        const report = () => onTime(player.getCurrentTime() * 1000);
        if (data === YT.PlayerState.PLAYING) timer = setInterval(report, 250);
        if (data === YT.PlayerState.ENDED) onTime(null);
      },
      onError
    }
  });
  return { seek: (ms) => { player.seekTo?.(ms / 1000, true); player.playVideo?.(); }, destroy: () => { clearInterval(timer); player.destroy?.(); } };
}

async function connectVimeo(host, video, { onTime, onError }, startMs) {
  const { default: Player } = await import('@vimeo/player');
  const player = new Player(host, { id: Number(video.externalId), responsive: false, dnt: true, width: 640 });
  // O Vimeo so aceita posicionar com a midia em andamento e nem sempre responde ao
  // comando play: o salto pedido antes disso espera o primeiro aviso de tempo.
  let started = false;
  let pendingMs = startMs;
  const ignore = () => {};
  const play = () => player.play().catch(ignore); // se o navegador bloquear, resta o botao do player
  const jump = (ms) => player.setCurrentTime(ms / 1000).catch(ignore);
  const seek = (ms) => {
    if (started) jump(ms);
    else pendingMs = ms;
    play();
  };
  player.on('timeupdate', ({ seconds }) => {
    if (!started) {
      started = true;
      if (pendingMs > 0) return void jump(pendingMs);
    }
    return onTime(seconds * 1000);
  });
  player.on('ended', () => onTime(null));
  player.ready().then(play, onError);
  return { seek, destroy: () => player.destroy().catch(ignore) };
}

/**
 * Nada e carregado do YouTube ou do Vimeo antes do clique no botao de reproduzir.
 * onTime recebe a posicao em ms durante a reproducao, ou null ao terminar.
 */
export const VideoPlayer = forwardRef(function VideoPlayer({ video, coverUrl, title, onTime }, ref) {
  const [startMs, setStartMs] = useState(null);
  const [failed, setFailed] = useState(false);
  const host = useRef(null);
  const controls = useRef(null);
  const report = useRef(onTime);
  report.current = onTime;
  const opened = startMs !== null;

  useEffect(() => {
    if (!opened || !video) return undefined;
    let cancelled = false;
    const events = { onTime: (ms) => !cancelled && report.current?.(ms), onError: () => !cancelled && setFailed(true) };
    // Um elemento novo por montagem: os players substituem o conteudo que recebem.
    const mount = host.current.appendChild(Object.assign(document.createElement('div'), { className: 'h-full w-full' }));
    const connect = video.provider === 'youtube' ? connectYouTube : connectVimeo;
    connect(mount, video, events, startMs).then((player) => {
      if (cancelled) player.destroy();
      else controls.current = player;
    }, events.onError);
    return () => {
      cancelled = true;
      controls.current?.destroy();
      controls.current = null;
      mount.remove();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [opened, video?.provider, video?.externalId]);

  useImperativeHandle(ref, () => ({ seek: (ms) => (controls.current ? controls.current.seek(ms) : setStartMs(ms)) }), []);

  const frame = 'relative aspect-video w-full overflow-hidden rounded-xl border border-line bg-black';
  if (!video) {
    return (
      <div className={`${frame} flex flex-col items-center justify-center gap-2 !bg-surface px-6 text-center`}>
        <VideoOff className="h-8 w-8 text-muted" />
        <p className="text-sm font-semibold">Vídeo ainda não disponível</p>
        <p className="text-xs text-muted">Nenhum vídeo foi cadastrado para esta música.</p>
      </div>
    );
  }
  return (
    <figure>
      <div className={frame}>
        {opened ? (
          <div ref={host} className="h-full w-full [&_iframe]:h-full [&_iframe]:w-full" />
        ) : (
          <button type="button" onClick={() => setStartMs(0)} className="group absolute inset-0 h-full w-full" aria-label={`Reproduzir vídeo: ${video.title || title}`}>
            <Cover src={coverUrl} className="h-full w-full opacity-60 transition group-hover:opacity-80" />
            <CirclePlay className="absolute left-1/2 top-1/2 h-16 w-16 -translate-x-1/2 -translate-y-1/2 rounded-full bg-canvas/80 text-ink transition group-hover:scale-110 group-hover:text-brand" strokeWidth={1.25} />
          </button>
        )}
        {failed && (
          <div role="alert" className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-surface px-6 text-center text-sm">
            <p>Não foi possível reproduzir o vídeo aqui.</p>
            <a href={video.watchUrl} target="_blank" rel="noreferrer" className="btn-outline">Abrir na página original <ExternalLink className="h-4 w-4" /></a>
          </div>
        )}
      </div>
      {video.title && <figcaption className="mt-2 text-xs leading-relaxed text-muted">{video.title}</figcaption>}
    </figure>
  );
});
