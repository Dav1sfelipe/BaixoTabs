/** Separa a busca em termos e escapa os curingas do LIKE. */
export const toLikeTerms = (text) =>
  text
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 8)
    .map((term) => `%${term.replace(/[\\%_]/g, '\\$&')}%`);
