/** Prepara letra, cifra e tablatura de um trecho para exibicao. */
const CHORD = /\[([^\]\n]+)\]/g;

const blocks = (text) => (text ? text.split(/\n[ \t]*\n+/).filter((block) => block.trim()) : []);

/** "[Em]Ola" -> { chords: "Em", text: "Ola" }, com cada cifra acima da sua silaba. */
export function splitChords(line) {
  let text = '';
  let chords = '';
  let cursor = 0;
  for (const match of line.matchAll(CHORD)) {
    text += line.slice(cursor, match.index);
    // Cifras proximas demais recebem um espaco para nao se juntarem.
    if (chords && chords.length >= text.length) chords += ' ';
    chords = chords.padEnd(text.length) + match[1];
    cursor = match.index + match[0].length;
  }
  text += line.slice(cursor);
  return { chords: chords.trimEnd(), text: text.trimEnd() };
}

/** Cada estrofe (separada por linha vazia) acompanha o bloco de tablatura de mesma posicao. */
export function pairBlocks({ lyrics, tab }) {
  const stanzas = blocks(lyrics);
  const systems = blocks(tab);
  return Array.from({ length: Math.max(stanzas.length, systems.length) }, (_, index) => ({
    lines: stanzas[index]?.split('\n').map(splitChords) ?? [],
    tab: systems[index] ?? ''
  }));
}
