/** Teoria musical basica: notas, tonalidades e cifras. */
const SHARPS = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const FLATS = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
const FLAT_KEYS = new Set(['F', 'Bb', 'Eb', 'Ab', 'Db', 'Dm', 'Gm', 'Cm', 'Fm', 'Bbm', 'Ebm']);
// Grafia usual de cada tonalidade, por altura
const MAJOR_KEYS = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
const MINOR_KEYS = ['Cm', 'C#m', 'Dm', 'Ebm', 'Em', 'Fm', 'F#m', 'Gm', 'G#m', 'Am', 'Bbm', 'Bm'];

const mod12 = (value) => ((value % 12) + 12) % 12;

export const MIN_SEMITONES = -5;
export const MAX_SEMITONES = 6;

export function noteIndex(note) {
  const sharp = SHARPS.indexOf(note);
  if (sharp >= 0) return sharp;
  const flat = FLATS.indexOf(note);
  if (flat >= 0) return flat;
  return { Cb: 11, Fb: 4, 'E#': 5, 'B#': 0 }[note];
}

export function transposeKey(key, semitones) {
  if (!key || !semitones) return key;
  const isMinor = key.endsWith('m');
  const index = mod12(noteIndex(isMinor ? key.slice(0, -1) : key) + semitones);
  return (isMinor ? MINOR_KEYS : MAJOR_KEYS)[index];
}

export function transpositionOptions(key) {
  const options = [];
  for (let semitones = MIN_SEMITONES; semitones <= MAX_SEMITONES; semitones += 1) {
    options.push({ semitones, key: transposeKey(key, semitones) || null });
  }
  return options;
}

const CHORD = /\[([^\]\n]+)\]/g;

/** Transpoe as cifras entre colchetes ([Em7], [D/F#]) sem alterar a letra. */
export function transposeChords(text, semitones, targetKey) {
  if (!semitones) return text;
  const scale = FLAT_KEYS.has(targetKey) ? FLATS : SHARPS;
  const shift = (note) => scale[mod12(noteIndex(note) + semitones)];
  return text.replace(CHORD, (match, chord) => {
    const parts = /^([A-G][#b]?)([^/]*)(?:\/([A-G][#b]?))?$/.exec(chord);
    if (!parts) return match;
    const [, root, quality, bass] = parts;
    return `[${shift(root)}${quality}${bass ? `/${shift(bass)}` : ''}]`;
  });
}
