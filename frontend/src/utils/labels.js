export const DIFFICULTY = {
  iniciante: { label: 'Iniciante', color: 'text-brand' },
  intermediario: { label: 'Intermediário', color: 'text-warning' },
  avancado: { label: 'Avançado', color: 'text-danger' }
};
export const SECTION_TYPES = {
  introducao: 'Introdução',
  verso: 'Verso',
  'pre-refrao': 'Pré-refrão',
  refrao: 'Refrão',
  ponte: 'Ponte',
  solo: 'Solo',
  final: 'Final'
};
export const CONTENT_ORIGINS = {
  original: 'Conteúdo original',
  licensed: 'Conteúdo licenciado',
  authorized: 'Publicado com autorização',
  public_domain: 'Domínio público'
};
export const sectionName = (section) => section.label || SECTION_TYPES[section.type];

const number = new Intl.NumberFormat('pt-BR');
const compact = new Intl.NumberFormat('pt-BR', { notation: 'compact', maximumFractionDigits: 1 });
export const formatNumber = (value) => (value >= 100000 ? compact : number).format(value);
export const plural = (total, one, many) => `${formatNumber(total)} ${total === 1 ? one : many}`;
export const formatDate = (value) => new Date(value).toLocaleDateString('pt-BR');

/** "E A D G" -> "Padrão (E A D G)" */
export const tuningLabel = (tuning) => (tuning === 'E A D G' ? `Padrão (${tuning})` : tuning);

export function formatTime(ms) {
  const total = Math.floor(ms / 1000);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}
