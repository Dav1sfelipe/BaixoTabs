import { ArrowDown, ArrowUp, CircleAlert, CircleCheck, Copy, Rows4, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useWatch } from 'react-hook-form';
import { useDebounce } from '../../hooks/useDebounce.js';
import { previewTablature } from '../../services/adminService.js';
import { SECTION_TYPES } from '../../utils/labels.js';
import { parseTime } from '../../utils/time.js';
import { Field } from '../Field.jsx';
import { Select } from '../Select.jsx';
import { SectionView } from '../song/SectionView.jsx';

/** Bloco vazio com dois compassos, no formato da afinacao escolhida. */
function blankSystem(tuning) {
  const strings = tuning.trim().split(/\s+/).reverse();
  const width = Math.max(...strings.map((string) => string.length));
  return strings.map((string) => `${string.padEnd(width)}|-----------------|-----------------|`).join('\n');
}

const timeRule = { validate: (value) => !Number.isNaN(parseTime(value)) || 'Use min:seg, como 1:05 ou 1:05.250.' };

export function SectionEditor({ index, total, form, onMove, onDuplicate, onRemove }) {
  const { control, register, setValue, formState } = form;
  const section = useWatch({ control, name: `sections.${index}` });
  const tuning = useWatch({ control, name: 'tuning' });
  const errors = formState.errors.sections?.[index] ?? {};
  const tab = useDebounce(section.tab, 400);
  const [check, setCheck] = useState({ valid: true, errors: [] });

  useEffect(() => {
    if (!tab.trim()) {
      setCheck({ valid: true, errors: [] });
      return undefined;
    }
    const controller = new AbortController();
    // A validacao e a mesma usada ao salvar: a regra fica somente na API.
    previewTablature({ tab, tuning }, controller.signal).then(setCheck, (error) => !controller.signal.aborted && setCheck({ valid: false, errors: [error.message] }));
    return () => controller.abort();
  }, [tab, tuning]);

  const path = (name) => `sections.${index}.${name}`;
  const addSystem = () => setValue(path('tab'), [section.tab.trimEnd(), blankSystem(tuning)].filter(Boolean).join('\n\n'), { shouldDirty: true });
  const name = section.label || SECTION_TYPES[section.type];

  return (
    <fieldset className="card min-w-0 p-4 sm:p-5">
      <legend className="sr-only">Trecho {index + 1}: {name}</legend>
      <div className="mb-4 flex items-center justify-between gap-2">
        <h3 className="font-semibold"><span className="mr-2 text-muted">{index + 1}.</span>{name}</h3>
        <div className="flex">
          <button type="button" className="icon-btn" disabled={index === 0} onClick={() => onMove(index, index - 1)} aria-label={`Mover ${name} para cima`}><ArrowUp className="h-4 w-4" /></button>
          <button type="button" className="icon-btn" disabled={index === total - 1} onClick={() => onMove(index, index + 1)} aria-label={`Mover ${name} para baixo`}><ArrowDown className="h-4 w-4" /></button>
          <button type="button" className="icon-btn" onClick={() => onDuplicate(index)} aria-label={`Duplicar ${name}`}><Copy className="h-4 w-4" /></button>
          <button type="button" className="icon-btn hover:text-danger" onClick={() => onRemove(index, name)} aria-label={`Excluir ${name}`}><Trash2 className="h-4 w-4" /></button>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Field label="Tipo" error={errors.type}><Select className="w-full" {...register(path('type'))}>{Object.entries(SECTION_TYPES).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</Select></Field>
        <Field label="Nome exibido" error={errors.label}><input className="field" maxLength={60} placeholder={SECTION_TYPES[section.type]} {...register(path('label'))} /></Field>
        <Field label="Início no vídeo" error={errors.startMs}><input className="field" placeholder="0:00" {...register(path('startMs'), timeRule)} /></Field>
        <Field label="Fim no vídeo" error={errors.endMs}><input className="field" placeholder="0:15" {...register(path('endMs'), timeRule)} /></Field>
      </div>
      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <div className="min-w-0 space-y-4">
          <Field label="Letra e cifras" error={errors.lyrics} hint="Cifras entre colchetes antes da sílaba: [Em]Texto. Uma linha vazia passa para o próximo bloco da tablatura.">
            <textarea rows={5} wrap="off" spellCheck={false} className="field tab-text overflow-x-auto text-[13px]" {...register(path('lyrics'))} />
          </Field>
          <div>
            <Field label="Tablatura" error={errors.tab} hint="Uma linha por corda, da aguda para a grave. Separe os blocos com uma linha vazia.">
              <textarea rows={10} wrap="off" spellCheck={false} autoCapitalize="off" autoCorrect="off" className="field tab-text overflow-x-auto text-[13px]" {...register(path('tab'))} />
            </Field>
            <button type="button" className="btn-outline mt-2" onClick={addSystem}><Rows4 className="h-4 w-4" /> Inserir bloco vazio</button>
          </div>
        </div>
        <div className="min-w-0">
          <p className="mb-1.5 text-sm font-medium">Prévia</p>
          <div className="rounded-lg border border-line bg-canvas p-2"><SectionView section={{ ...section, startMs: null }} fontSize={13} /></div>
          {section.tab.trim() && (
            <div role="status" className={`mt-2 flex items-start gap-2 text-xs ${check.valid ? 'text-brand' : 'text-danger'}`}>
              {check.valid ? <CircleCheck className="h-4 w-4 shrink-0" /> : <CircleAlert className="h-4 w-4 shrink-0" />}
              {check.valid ? 'Cordas alinhadas.' : <ul className="space-y-1">{check.errors.slice(0, 4).map((error) => <li key={error}>{error}</li>)}</ul>}
            </div>
          )}
        </div>
      </div>
    </fieldset>
  );
}
