import { useState } from 'react';
import { useConfirm } from '../contexts/ConfirmContext.jsx';
import { useToast } from '../contexts/ToastContext.jsx';
import { useAsync } from './useAsync.js';
import { useDebounce } from './useDebounce.js';

/** Busca, paginacao e exclusao com confirmacao das listagens do painel. */
export function useAdminList(source, params = {}) {
  const [query, setQueryValue] = useState('');
  const [page, setPage] = useState(1);
  const q = useDebounce(query);
  const state = useAsync((signal) => source.list({ ...params, q: q || undefined, page, limit: 20 }, signal), [q, page, JSON.stringify(params)]);
  const confirm = useConfirm();
  const toast = useToast();

  const remove = async (id, { title, message, success }) => {
    if (!(await confirm({ title, message }))) return;
    try {
      await source.remove(id);
      toast.success(success);
      if (state.data?.items.length === 1 && page > 1) setPage(page - 1);
      else state.reload();
    } catch (error) {
      toast.error(error.message);
    }
  };
  const setQuery = (value) => {
    setQueryValue(value);
    setPage(1);
  };
  return { state, query, setQuery, page, setPage, remove };
}
