/**
 * Regras das tablaturas. Um "sistema" e um grupo de linhas consecutivas, uma
 * por corda (da mais aguda para a mais grave); sistemas sao separados por linha vazia.
 */
import { noteIndex } from './music.js';

export const MAX_FRET = 24;
const TUNING = /^[A-G][#b]?( [A-G][#b]?){3,5}$/;
const LINE = /^([A-Ga-g][#b]?)\s*\|(.*)\|$/;
const BODY = /^[0-9\-|hpbrsxXtTvgG/\\~().<>^=*:]*$/;

export const isValidTuning = (tuning) => TUNING.test(tuning);

/** Rotulos na ordem de leitura da tablatura: corda aguda em cima. */
export const stringLabels = (tuning) => tuning.split(' ').reverse();

const splitSystems = (content) =>
  content
    .replace(/\r\n?/g, '\n')
    .split(/\n[ \t]*\n+/)
    .map((block) => block.split('\n').map((line) => line.trim()).filter(Boolean))
    .filter((lines) => lines.length);

/**
 * Confere e normaliza uma tablatura. As linhas precisam ter o mesmo tamanho:
 * e isso que garante o alinhamento entre as cordas.
 */
export function parseTablature(content, tuning) {
  const labels = stringLabels(tuning);
  const labelWidth = Math.max(...labels.map((label) => label.length));
  const errors = [];
  const systems = splitSystems(content).map((lines, systemIndex) => {
    const where = `Bloco ${systemIndex + 1}`;
    if (lines.length !== labels.length) {
      errors.push(`${where}: esperadas ${labels.length} linhas (${labels.join(', ')}), encontradas ${lines.length}.`);
      return [];
    }
    const bodies = lines.map((line, index) => {
      const match = LINE.exec(line);
      if (!match) {
        errors.push(`${where}, linha ${index + 1}: use o formato ${labels[index]}|--------|.`);
        return '';
      }
      if (match[1].toLowerCase() !== labels[index].toLowerCase()) {
        errors.push(`${where}, linha ${index + 1}: esperada a corda ${labels[index]}, encontrada ${match[1]}.`);
      }
      if (!BODY.test(match[2])) errors.push(`${where}, corda ${labels[index]}: há caracteres inválidos.`);
      const highFret = (match[2].match(/\d+/g) || []).find((fret) => Number(fret) > MAX_FRET);
      if (highFret) errors.push(`${where}, corda ${labels[index]}: a casa ${highFret} passa do limite de ${MAX_FRET}.`);
      return match[2];
    });
    if (bodies.every(Boolean) && new Set(bodies.map((body) => body.length)).size > 1) {
      const sizes = bodies.map((body, index) => `${labels[index]}=${body.length}`).join(', ');
      errors.push(`${where}: as cordas têm tamanhos diferentes (${sizes}).`);
    }
    const bars = new Set(bodies.map((body) => [...body.matchAll(/\|/g)].map((bar) => bar.index).join()));
    if (bars.size > 1) errors.push(`${where}: as barras de compasso (|) precisam estar na mesma coluna em todas as cordas.`);
    return bodies;
  });

  return {
    errors,
    systems,
    content: errors.length ? content : formatSystems(systems, labels, labelWidth)
  };
}

function formatSystems(systems, labels, labelWidth) {
  return systems
    .map((bodies) => bodies.map((body, index) => `${labels[index].padEnd(labelWidth)}|${body}|`).join('\n'))
    .join('\n\n');
}

/** Intervalos, em semitons, entre cada corda e a corda imediatamente mais grave. */
function intervalsBelow(tuning) {
  const notes = stringLabels(tuning).map(noteIndex);
  return notes.map((note, index) => (index === notes.length - 1 ? 0 : (note - notes[index + 1] + 12) % 12 || 12));
}

const shiftRun = (text, amount) => text.replace(/\d+/g, (fret) => String(Number(fret) + amount));
const fits = (text) => (text.match(/\d+/g) || []).every((fret) => Number(fret) <= MAX_FRET) && !/-\d/.test(text);

/** Escolhe corda e texto para uma frase transposta, mantendo a mesma altura sempre que possivel. */
function placeRun(run, semitones, below, occupied) {
  const candidates = [];
  const consider = (string, amount) => {
    const text = shiftRun(run.text, amount);
    if (fits(text)) candidates.push({ string, text });
  };
  consider(run.string, semitones);
  let amount = semitones;
  for (let string = run.string; string < below.length - 1; string += 1) consider(string + 1, (amount += below[string]));
  amount = semitones;
  for (let string = run.string - 1; string >= 0; string -= 1) consider(string, (amount -= below[string]));
  // Sem essa altura no instrumento: usa a oitava mais proxima, na mesma corda.
  consider(run.string, semitones + 12);
  consider(run.string, semitones - 12);
  return candidates.find(({ string }) => !occupied.has(string)) || candidates[0] || { string: run.string, text: run.text };
}

function transposeSystem(bodies, semitones, below) {
  // Uma frase e uma sequencia ligada por tecnicas (5h7, 7/9): suas notas mudam juntas.
  const runs = bodies
    .flatMap((body, string) =>
      [...body.matchAll(/[^-|]+/g)].map((match) => ({
        string,
        text: match[0],
        start: match.index,
        end: match.index + match[0].length
      }))
    )
    .sort((a, b) => a.start - b.start || a.string - b.string);

  // Colunas em que ha notas; frases sobrepostas compartilham o mesmo segmento.
  const segments = [];
  for (const run of runs) {
    const last = segments.at(-1);
    if (last && run.start < last.end) {
      last.end = Math.max(last.end, run.end);
      last.runs.push(run);
    } else segments.push({ start: run.start, end: run.end, runs: [run] });
  }

  const output = bodies.map(() => '');
  const copyGap = (from, to) => bodies.forEach((body, string) => (output[string] += body.slice(from, to)));
  let cursor = 0;
  for (const segment of segments) {
    copyGap(cursor, segment.start);
    const cells = bodies.map(() => '');
    // As cordas ainda por processar tambem contam como ocupadas, para nao colidirem.
    const pending = segment.runs.map((run) => run.string);
    for (const run of segment.runs) {
      pending.shift();
      const occupied = new Set(pending.filter((string) => string !== run.string));
      cells.forEach((cell, string) => {
        if (cell && string !== run.string) occupied.add(string);
      });
      const { string, text } = /\d/.test(run.text) ? placeRun(run, semitones, below, occupied) : run;
      const offset = run.start - segment.start;
      const separator = cells[string] && cells[string].length >= offset ? '-' : '';
      cells[string] = cells[string].padEnd(offset, '-') + separator + text;
    }
    const width = Math.max(segment.end - segment.start, ...cells.map((cell) => cell.length));
    // Uma nota que mudou de corda nao pode encostar na anterior (5 e 7 virariam 57).
    if (cells.some((cell, string) => /^[^-|]/.test(cell) && /[^-|]$/.test(output[string]))) {
      output.forEach((_, string) => (output[string] += '-'));
    }
    cells.forEach((cell, string) => (output[string] += cell.padEnd(width, '-')));
    cursor = segment.end;
  }
  copyGap(cursor, bodies[0].length);
  return output;
}

export function transposeTablature(content, tuning, semitones) {
  if (!semitones || !content) return content;
  const { systems, errors } = parseTablature(content, tuning);
  if (errors.length) return content;
  const labels = stringLabels(tuning);
  const below = intervalsBelow(tuning);
  return formatSystems(
    systems.map((bodies) => transposeSystem(bodies, semitones, below)),
    labels,
    Math.max(...labels.map((label) => label.length))
  );
}
