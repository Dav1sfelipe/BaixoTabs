/** "1:05" ou "1:05.250" -> 65250 ms. Vazio -> null; formato invalido -> NaN. */
export function parseTime(text) {
  const value = String(text ?? '').trim();
  if (!value) return null;
  const match = /^(\d{1,3}):([0-5]?\d)(?:[.,](\d{1,3}))?$/.exec(value);
  return match ? Number(match[1]) * 60000 + Number(match[2]) * 1000 + Number((match[3] || '').padEnd(3, '0')) : NaN;
}

export function toTimeInput(ms) {
  if (ms === null || ms === undefined) return '';
  const rest = ms % 1000;
  const seconds = Math.floor(ms / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}${rest ? `.${String(rest).padStart(3, '0')}` : ''}`;
}
