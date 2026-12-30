/** Abas com navegacao por setas, no padrao WAI-ARIA. */
export function Tabs({ tabs, active, onChange, label, className = '' }) {
  const onKeyDown = (event) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const index = tabs.findIndex((tab) => tab.id === active);
    const next = tabs[(index + step + tabs.length) % tabs.length];
    onChange(next.id);
    document.getElementById(`tab-${next.id}`)?.focus();
  };
  return (
    <div role="tablist" aria-label={label} onKeyDown={onKeyDown} className={`flex overflow-x-auto border-b border-line [scrollbar-width:none] ${className}`}>
      {tabs.map(({ id, label: text, icon: Icon }) => (
        <button
          key={id}
          id={`tab-${id}`}
          type="button"
          role="tab"
          aria-selected={active === id}
          aria-controls="painel"
          tabIndex={active === id ? 0 : -1}
          onClick={() => onChange(id)}
          className={`-mb-px flex h-12 shrink-0 items-center gap-2 border-b-2 px-4 text-sm font-medium transition focus-visible:ring-inset focus-visible:ring-offset-0 sm:px-5 ${
            active === id ? 'border-brand bg-brand/10 text-brand' : 'border-transparent text-muted hover:text-ink'
          }`}
        >
          {Icon && <Icon className="h-4 w-4" />}
          {text}
        </button>
      ))}
    </div>
  );
}
