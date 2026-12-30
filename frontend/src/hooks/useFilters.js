import { useSearchParams } from 'react-router-dom';

/** Filtros guardados na URL: podem ser compartilhados e respeitam o botao voltar. */
export function useFilters(defaults) {
  const [params, setParams] = useSearchParams();
  const filters = Object.fromEntries(Object.entries(defaults).map(([key, value]) => [key, params.get(key) ?? value]));
  const page = Math.max(1, Number.parseInt(params.get('pagina'), 10) || 1);

  const update = (changes) =>
    setParams((current) => {
      const next = new URLSearchParams(current);
      next.delete('pagina');
      for (const [key, value] of Object.entries(changes)) {
        if (value === '' || value === defaults[key]) next.delete(key);
        else next.set(key, value);
      }
      return next;
    }, { replace: true });

  const setPage = (value) => {
    setParams((current) => {
      const next = new URLSearchParams(current);
      next.set('pagina', value);
      return next;
    });
    window.scrollTo(0, 0);
  };
  return { filters, page, update, setPage };
}
