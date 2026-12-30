import { ChevronLeft, ChevronRight } from 'lucide-react';

export function Pagination({ meta, onChange }) {
  if (!meta || meta.pages <= 1) return null;
  const { page, pages } = meta;
  return (
    <nav aria-label="Paginação" className="mt-8 flex items-center justify-center gap-4 text-sm">
      <button type="button" className="btn-outline" disabled={page <= 1} onClick={() => onChange(page - 1)}>
        <ChevronLeft className="h-4 w-4" /> Anterior
      </button>
      <span className="text-muted">Página {page} de {pages}</span>
      <button type="button" className="btn-outline" disabled={page >= pages} onClick={() => onChange(page + 1)}>
        Próxima <ChevronRight className="h-4 w-4" />
      </button>
    </nav>
  );
}
