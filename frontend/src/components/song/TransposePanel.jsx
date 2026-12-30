import { Minus, Plus, RotateCcw } from 'lucide-react';

export function TransposePanel({ transposition, tuning, onChange, busy }) {
  const { semitones, options } = transposition;
  const current = options.find((option) => option.semitones === semitones);
  const original = options.find((option) => option.semitones === 0);
  const label = (option) => option.key ?? `${option.semitones > 0 ? '+' : ''}${option.semitones}`;
  return (
    <div className="card max-w-3xl p-5 sm:p-6">
      <h2 className="text-lg font-bold">Transposição</h2>
      <p className="mt-1.5 text-sm leading-relaxed text-muted">
        Escolha o tom. As cifras e as casas da tablatura são recalculadas para a afinação {tuning}; notas fora do alcance passam para outra corda ou oitava.
      </p>
      <div className="mt-6 flex items-center justify-center gap-6">
        <button type="button" className="btn-outline h-12 w-12 px-0" disabled={busy || semitones <= options[0].semitones} onClick={() => onChange(semitones - 1)} aria-label="Descer meio tom"><Minus className="h-5 w-5" /></button>
        <div className="min-w-32 text-center" aria-live="polite">
          <p className="text-4xl font-bold text-brand">{label(current)}</p>
          <p className="mt-1 text-xs text-muted">{semitones === 0 ? 'Tom original' : `${semitones > 0 ? '+' : ''}${semitones} ${Math.abs(semitones) === 1 ? 'semitom' : 'semitons'}`}</p>
        </div>
        <button type="button" className="btn-outline h-12 w-12 px-0" disabled={busy || semitones >= options.at(-1).semitones} onClick={() => onChange(semitones + 1)} aria-label="Subir meio tom"><Plus className="h-5 w-5" /></button>
      </div>
      <div className="mt-6 grid grid-cols-4 gap-2 sm:grid-cols-6" role="group" aria-label="Tons disponíveis">
        {options.map((option) => (
          <button key={option.semitones} type="button" disabled={busy} aria-pressed={option.semitones === semitones} onClick={() => onChange(option.semitones)} className={`${option.semitones === semitones ? 'btn-primary' : 'btn-outline'} px-2`}>
            {label(option)}{option.semitones === 0 && <span className="text-[10px] font-normal opacity-80">orig.</span>}
          </button>
        ))}
      </div>
      {semitones !== 0 && <button type="button" className="btn-ghost mt-5" onClick={() => onChange(0)}><RotateCcw className="h-4 w-4" /> Voltar para {label(original)}</button>}
    </div>
  );
}
