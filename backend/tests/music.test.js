import assert from 'node:assert/strict';
import test from 'node:test';
import { noteIndex, transposeChords, transposeKey } from '../src/utils/music.js';
import { parseTablature, stringLabels, transposeTablature } from '../src/utils/tablature.js';
import { parseVideoUrl } from '../src/utils/video.js';

const STANDARD = 'E A D G';
const tab = (...lines) => lines.join('\n');
const widths = (content) => new Set(content.split('\n').filter(Boolean).map((line) => line.length));

/** Alturas tocadas, em semitons, ignorando a oitava. */
function pitches(content, tuning = STANDARD) {
  const strings = stringLabels(tuning);
  const notes = [];
  content.split('\n').forEach((line, string) => {
    for (const match of line.slice(line.indexOf('|')).matchAll(/\d+/g)) notes.push((noteIndex(strings[string]) + Number(match[0])) % 12);
  });
  return notes.sort((a, b) => a - b);
}

test('aceita e normaliza uma tablatura valida', () => {
  const result = parseTablature(tab('g|--2-|', 'D|----|', 'A|-0--|', 'E|3---|'), STANDARD);
  assert.deepEqual(result.errors, []);
  assert.equal(result.content.split('\n')[0], 'G|--2-|');
});

test('recusa cordas desalinhadas, faltando, trocadas ou com casas impossiveis', () => {
  const errors = (...lines) => parseTablature(tab(...lines), STANDARD).errors.join(' ');
  assert.match(errors('G|---|', 'D|----|', 'A|----|', 'E|----|'), /tamanhos diferentes/);
  assert.match(errors('G|----|', 'D|----|', 'A|----|'), /esperadas 4 linhas/);
  assert.match(errors('D|----|', 'G|----|', 'A|----|', 'E|----|'), /esperada a corda G/);
  assert.match(errors('G|-25-|', 'D|----|', 'A|----|', 'E|----|'), /limite de 24/);
  assert.match(errors('G|<b>-|', 'D|----|', 'A|-é--|', 'E|----|'), /caracteres inválidos/);
  assert.match(errors('G|-|--|', 'D|--|-|', 'A|-|--|', 'E|-|--|'), /barras de compasso/);
});

test('afinacoes de 5 cordas e com acidentes ficam alinhadas', () => {
  const result = parseTablature(tab('F#|----|', 'C#|----|', 'G#|----|', 'D#|-0--|'), 'D# G# C# F#');
  assert.deepEqual(result.errors, []);
  assert.equal(stringLabels('B E A D G').length, 5);
});

test('transpor preserva alinhamento e intervalos em todos os tons', () => {
  const source = tab('G|-9--5h7-|---9-9|', 'D|-7------|x-----|', 'A|--0-5/7-|-12---|', 'E|0--3----|9-9---|');
  for (let semitones = -5; semitones <= 6; semitones += 1) {
    const moved = transposeTablature(source, STANDARD, semitones);
    assert.equal(widths(moved).size, 1, `desalinhada em ${semitones}`);
    assert.deepEqual(parseTablature(moved, STANDARD).errors, [], `invalida em ${semitones}`);
    const expected = pitches(source).map((note) => (note + semitones + 12) % 12).sort((a, b) => a - b);
    assert.deepEqual(pitches(moved), expected, `notas erradas em ${semitones}:\n${moved}`);
  }
});

test('notas vizinhas nao se juntam ao trocar de corda', () => {
  const source = tab('G|------|', 'D|------|', 'A|-0-0--|', 'E|--3---|');
  const moved = transposeTablature(source, STANDARD, -1);
  assert.deepEqual(pitches(moved), pitches(source).map((note) => (note + 11) % 12).sort((a, b) => a - b));
});

test('transpoe tons e cifras', () => {
  assert.equal(transposeKey('Em', 1), 'Fm');
  assert.equal(transposeKey('G', -2), 'F');
  assert.equal(transposeChords('[Em7]Olha [D/F#]so', 1, 'Fm'), '[Fm7]Olha [Eb/G]so');
  assert.equal(transposeChords('[Refrao] texto', 2, 'A'), '[Refrao] texto');
});

test('aceita somente links do YouTube e do Vimeo', () => {
  assert.deepEqual(parseVideoUrl('https://youtu.be/aqz-KE-bpKQ?t=3'), { provider: 'youtube', externalId: 'aqz-KE-bpKQ' });
  assert.deepEqual(parseVideoUrl('youtube.com/watch?v=aqz-KE-bpKQ'), { provider: 'youtube', externalId: 'aqz-KE-bpKQ' });
  assert.deepEqual(parseVideoUrl('https://vimeo.com/1084537'), { provider: 'vimeo', externalId: '1084537' });
  for (const bad of ['https://evil.com/watch?v=aqz-KE-bpKQ', 'https://youtube.com.evil.com/embed/aqz-KE-bpKQ', 'javascript:alert(1)', '']) {
    assert.equal(parseVideoUrl(bad), null, bad);
  }
});
