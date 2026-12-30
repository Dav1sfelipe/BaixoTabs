import { Clock } from 'lucide-react';
import { forwardRef } from 'react';
import { formatTime, sectionName } from '../../utils/labels.js';
import { pairBlocks } from '../../utils/sheet.js';

/**
 * Um trecho da musica. Cada estrofe fica no mesmo <pre> do bloco de tablatura
 * correspondente: a rolagem horizontal move letra, cifra e cordas juntas.
 */
export const SectionView = forwardRef(function SectionView({ section, showChords = true, fontSize = 15, active = false, onSeek }, ref) {
  const pairs = pairBlocks(section);
  const name = sectionName(section);
  return (
    <section ref={ref} aria-label={name} aria-current={active || undefined} className={`scroll-mt-44 rounded-xl border-l-2 py-3 pl-3 pr-1 transition-colors duration-300 sm:pl-4 ${active ? 'border-brand bg-brand/10' : 'border-transparent'}`}>
      <h3 className="mb-2.5 flex items-center gap-3 font-mono text-[15px] font-bold text-brand">
        [{name}]
        {section.startMs !== null && section.startMs !== undefined && onSeek && (
          <button type="button" onClick={() => onSeek(section.startMs)} className="no-print chip font-sans hover:border-brand" title="Ir para este trecho no vídeo">
            <Clock className="h-3 w-3" /> {formatTime(section.startMs)}
          </button>
        )}
      </h3>
      <div className="space-y-5">
        {pairs.map(({ lines, tab }, index) => (
          <div key={index} tabIndex={0} role="group" aria-label={`${name}, parte ${index + 1}`} className="print-block overflow-x-auto rounded pb-1">
            <pre className="tab-text w-max" style={{ fontSize }}>
              {lines.map(({ chords, text }, line) => (
                <span key={line}>
                  {showChords && chords && <span className="font-bold text-brand">{chords}{'\n'}</span>}
                  {text && <span className="text-ink">{text}{'\n'}</span>}
                </span>
              ))}
              {tab && <span className="text-ink/90">{tab}</span>}
            </pre>
          </div>
        ))}
        {!pairs.length && <p className="text-sm text-muted">Trecho sem letra e tablatura cadastradas.</p>}
      </div>
    </section>
  );
});
