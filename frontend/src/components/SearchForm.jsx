import { Search, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';

export function SearchForm({ initial = '', autoFocus = false, onSubmitted, className = '' }) {
  const [value, setValue] = useState(initial);
  const input = useRef(null);
  const navigate = useNavigate();
  useEffect(() => setValue(initial), [initial]);
  useEffect(() => {
    if (autoFocus) input.current.focus();
  }, [autoFocus]);

  const submit = (event) => {
    event.preventDefault();
    const query = value.trim();
    if (!query) return input.current.focus();
    navigate(`/busca?q=${encodeURIComponent(query)}`);
    return onSubmitted?.();
  };

  return (
    <form role="search" onSubmit={submit} className={`flex h-12 overflow-hidden rounded-xl border border-line bg-surface/90 transition focus-within:border-brand focus-within:ring-1 focus-within:ring-brand ${className}`}>
      <input
        ref={input}
        type="text"
        inputMode="search"
        enterKeyHint="search"
        value={value}
        maxLength={100}
        onChange={(event) => setValue(event.target.value)}
        placeholder="Busque por música, artista ou banda..."
        aria-label="Buscar por música, artista, álbum ou gênero"
        className="min-w-0 flex-1 bg-transparent px-4 text-sm outline-none placeholder:text-muted focus-visible:ring-0 focus-visible:ring-offset-0"
      />
      {value && (
        <button type="button" className="px-3 text-muted hover:text-ink" aria-label="Limpar busca" onClick={() => { setValue(''); input.current.focus(); }}>
          <X className="h-5 w-5" />
        </button>
      )}
      <button type="submit" aria-label="Pesquisar" className="flex w-14 items-center justify-center bg-brand text-brand-ink transition hover:bg-brand-hover">
        <Search className="h-5 w-5" />
      </button>
    </form>
  );
}
