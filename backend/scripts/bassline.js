/** Monta as linhas de baixo do conteudo de demonstracao a partir da harmonia. */
import { noteIndex } from '../src/utils/music.js';
import { stringLabels } from '../src/utils/tablature.js';

const STEPS = 8; // colcheias por compasso

// Cada posicao e uma colcheia: R tonica, 3 terca, 5 quinta, 7 setima menor, 8 oitava, x nota morta, . pausa
const GROOVES = {
  rock: ['RRRRRRRR', 'RRRR5588'],
  drive: ['RRRRRR5R', 'R8RR5R8R'],
  half: ['R...5...', 'R...8.5.'],
  octave: ['R8R8R8R8', 'R8R8587R'],
  pop: ['R..RR.5.', 'R..R8.5.'],
  walk: ['R.3.5.7.', 'R.5.8.5.'],
  bossa: ['R..55..R', 'R..55.8.'],
  gallop: ['RRR3RRR5', 'RRR8RR75'],
  reggae: ['..R.R35.', '..R.5.3.'],
  funk: ['Rx8xR.78', 'R.xR8x75'],
  rootfifth: ['R...5...', 'R.R.5.8.']
};

const CHORD = /^([A-G][#b]?)(m(?!aj))?/;

function noteFor(symbol, chord, strings) {
  const [, root, minor] = CHORD.exec(chord);
  const last = strings.length - 1;
  // Tonica na corda mais grave ate a 4a casa; acima disso, na corda seguinte.
  let string = last;
  let fret = (noteIndex(root) - noteIndex(strings[last]) + 12) % 12;
  if (fret > 4) {
    string = last - 1;
    fret = (noteIndex(root) - noteIndex(strings[last - 1]) + 12) % 12;
  }
  const place = { R: [0, 0], x: [0, 0], 3: [0, minor ? 3 : 4], 5: [1, 2], 7: [2, 0], 8: [2, 2] }[symbol];
  return { string: string - place[0], text: symbol === 'x' ? 'x' : String(fret + place[1]) };
}

export function buildTab(chords, groove, tuning) {
  const strings = stringLabels(tuning);
  return chords
    .split('|')
    .map((system) => {
      const rows = strings.map((label) => `${label}|`);
      system.trim().split(/\s+/).forEach((chord, bar) => {
        const pattern = GROOVES[groove][bar % 2];
        const cells = strings.map(() => '-');
        for (let step = 0; step < STEPS; step += 1) {
          const note = pattern[step] !== '.' && noteFor(pattern[step], chord, strings);
          cells.forEach((_, string) => (cells[string] += note && note.string === string ? note.text.padEnd(2, '-') : '--'));
        }
        rows.forEach((_, string) => (rows[string] += `${cells[string]}|`));
      });
      return rows.join('\n');
    })
    .join('\n\n');
}

/** Coloca a segunda cifra na palavra mais proxima do inicio do segundo compasso. */
export function buildLyrics(chords, lines = []) {
  const SECOND_BAR = 20;
  return chords
    .split('|')
    .map((system, index) => {
      const [first, second] = system.trim().split(/\s+/);
      const text = lines[index];
      if (!text) return `[${first}]${' '.repeat(SECOND_BAR)}[${second}]`;
      const starts = [...text.matchAll(/\s(?=\S)/g)].map((match) => match.index + 1);
      const target = starts.reduce((best, start) => (Math.abs(start - SECOND_BAR) < Math.abs(best - SECOND_BAR) ? start : best));
      return `[${first}]${text.slice(0, target)}[${second}]${text.slice(target)}`;
    })
    .join('\n\n');
}

export const countBars = (chords) => chords.split('|').reduce((total, system) => total + system.trim().split(/\s+/).length, 0);
