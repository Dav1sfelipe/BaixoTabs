import { CloudOff, LoaderCircle, Music2 } from 'lucide-react';

export function Spinner({ label = 'Carregando...' }) {
  return (
    <div role="status" className="flex items-center justify-center gap-3 py-16 text-muted">
      <LoaderCircle className="h-6 w-6 animate-spin text-brand" />
      <span>{label}</span>
    </div>
  );
}

export function EmptyState({ icon: Icon = Music2, title, children, action }) {
  return (
    <div className="card flex flex-col items-center gap-3 px-6 py-14 text-center">
      <Icon className="h-9 w-9 text-brand" />
      <h2 className="text-lg font-semibold">{title}</h2>
      {children && <p className="max-w-md text-sm text-muted">{children}</p>}
      {action}
    </div>
  );
}

export function ErrorState({ error, onRetry }) {
  return (
    <div role="alert">
      <EmptyState
        icon={CloudOff}
        title="Não foi possível carregar"
        action={onRetry && <button type="button" className="btn-outline mt-2" onClick={onRetry}>Tentar novamente</button>}
      >
        {error?.message}
      </EmptyState>
    </div>
  );
}

/** Escolhe entre carregando, erro, vazio e conteudo. */
export function AsyncContent({ loading, error, data, reload, skeleton, isEmpty, empty, children }) {
  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (!data) return skeleton ?? <Spinner />;
  if (isEmpty?.(data)) return empty;
  return <div className={`transition-opacity ${loading ? 'opacity-50' : ''}`} aria-busy={loading}>{children(data)}</div>;
}

export const Skeleton = ({ className = '' }) => <div className={`animate-pulse rounded-xl bg-surface ${className}`} />;

export function CardGridSkeleton({ count = 6, className = '' }) {
  return (
    <div className={className} role="status" aria-label="Carregando">
      {Array.from({ length: count }, (_, index) => <Skeleton key={index} className="aspect-[4/5]" />)}
    </div>
  );
}
