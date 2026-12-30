export const slugify = (text) =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80) || 'item';

/** Acrescenta -2, -3... ate encontrar um slug livre. */
export async function uniqueSlug(text, isTaken) {
  const base = slugify(text);
  let candidate = base;
  for (let suffix = 2; await isTaken(candidate); suffix += 1) candidate = `${base}-${suffix}`;
  return candidate;
}
