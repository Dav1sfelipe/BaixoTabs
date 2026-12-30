import { Minus, Plus } from 'lucide-react';

export const FONT = { min: 11, max: 24, initial: window.innerWidth < 640 ? 13 : 15 };

export function Toggle({ checked, onChange, children }) {
  return (
    <label className="flex shrink-0 cursor-pointer items-center gap-2 text-[13px] sm:gap-2.5 sm:text-sm">
      <input type="checkbox" role="switch" checked={checked} onChange={(event) => onChange(event.target.checked)} className="peer sr-only" />
      <span aria-hidden="true" className="relative h-6 w-10 rounded-full bg-raised transition after:absolute after:left-1 after:top-1 after:h-4 after:w-4 after:rounded-full after:bg-muted after:transition peer-checked:bg-brand/30 peer-checked:after:translate-x-4 peer-checked:after:bg-brand peer-focus-visible:ring-2 peer-focus-visible:ring-brand" />
      {children}
    </label>
  );
}

export function SheetToolbar({ fontSize, setFontSize, scrolling, setScrolling, speed, setSpeed, showChords, setShowChords, canFollow, follow, setFollow }) {
  const button = 'flex h-9 min-w-10 items-center justify-center px-2.5 text-sm font-semibold transition hover:bg-raised disabled:opacity-40';
  const resize = (change) => setFontSize(Math.min(FONT.max, Math.max(FONT.min, fontSize + change)));
  return (
    <div className="no-print sticky top-[72px] z-20 -mx-4 flex flex-wrap items-center gap-x-4 gap-y-2.5 border-b border-line bg-canvas/95 px-4 py-2.5 backdrop-blur sm:mx-0 sm:gap-x-6 sm:px-0">
      <div className="flex shrink-0 items-center gap-3">
        <span className="hidden text-sm text-muted md:block">Tamanho da fonte:</span>
        <div role="group" aria-label="Tamanho da fonte" className="flex divide-x divide-line overflow-hidden rounded-lg border border-line bg-surface">
          <button type="button" className={button} onClick={() => resize(-1)} disabled={fontSize <= FONT.min} aria-label="Diminuir fonte">A-</button>
          <button type="button" className={button} onClick={() => setFontSize(FONT.initial)} aria-label="Restaurar tamanho original">A</button>
          <button type="button" className={button} onClick={() => resize(1)} disabled={fontSize >= FONT.max} aria-label="Aumentar fonte">A+</button>
        </div>
      </div>
      <Toggle checked={scrolling} onChange={setScrolling}>Rolagem automática</Toggle>
      {scrolling && (
        <div className="flex shrink-0 items-center gap-1 text-sm" role="group" aria-label="Velocidade da rolagem">
          <button type="button" className="icon-btn h-9 w-9" disabled={speed <= 1} onClick={() => setSpeed(speed - 1)} aria-label="Mais devagar"><Minus className="h-4 w-4" /></button>
          <span className="w-6 text-center font-semibold text-brand" aria-live="polite">{speed}x</span>
          <button type="button" className="icon-btn h-9 w-9" disabled={speed >= 10} onClick={() => setSpeed(speed + 1)} aria-label="Mais rápido"><Plus className="h-4 w-4" /></button>
        </div>
      )}
      <Toggle checked={showChords} onChange={setShowChords}>Mostrar cifras</Toggle>
      {canFollow && <Toggle checked={follow} onChange={setFollow}>Acompanhar vídeo</Toggle>}
    </div>
  );
}
