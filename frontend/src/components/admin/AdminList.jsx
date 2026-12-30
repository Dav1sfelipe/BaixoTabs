import { Pencil, Search, Trash2 } from 'lucide-react';
import { Pagination } from '../Pagination.jsx';
import { AsyncContent, EmptyState } from '../States.jsx';

export function SearchBox({ value, onChange, placeholder }) {
  return (
    <div className="relative min-w-0 flex-1 sm:max-w-sm">
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
      <input type="search" className="field pl-10" value={value} maxLength={100} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} aria-label={placeholder} />
    </div>
  );
}

/** columns: [{ label, className, render(item) }]. As acoes ficam sempre na ultima coluna. */
export function AdminList({ state, columns, actions, onPage, emptyTitle }) {
  return (
    <AsyncContent {...state} isEmpty={(data) => !data.items.length} empty={<EmptyState title={emptyTitle} />}>
      {({ items, meta }) => (
        <>
          <div className="card overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line text-xs text-muted">
                <tr>
                  {columns.map(({ label, className = '' }) => <th key={label} scope="col" className={`px-4 py-3 font-medium ${className}`}>{label}</th>)}
                  {actions && <th scope="col" className="px-4 py-3 text-right font-medium">Ações</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {items.map((item) => (
                  <tr key={item.id} className="transition hover:bg-raised/40">
                    {columns.map(({ label, className = '', render }) => <td key={label} className={`px-4 py-3 ${className}`}>{render(item)}</td>)}
                    {actions && <td className="px-4 py-2"><div className="flex justify-end">{actions(item)}</div></td>}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {meta && <Pagination meta={meta} onChange={onPage} />}
        </>
      )}
    </AsyncContent>
  );
}

export const EditButton = ({ name, onClick }) => <button type="button" className="icon-btn" onClick={onClick} aria-label={`Editar ${name}`} title="Editar"><Pencil className="h-4 w-4" /></button>;
export const DeleteButton = ({ name, onClick }) => <button type="button" className="icon-btn hover:text-danger" onClick={onClick} aria-label={`Excluir ${name}`} title="Excluir"><Trash2 className="h-4 w-4" /></button>;
