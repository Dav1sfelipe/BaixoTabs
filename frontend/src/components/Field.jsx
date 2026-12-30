import { cloneElement, useId } from 'react';

/** Rotulo, controle, ajuda e erro ligados para leitores de tela. */
export function Field({ label, error, hint, required, className = '', children }) {
  const id = useId();
  const message = error?.message ?? error;
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        {label}
        {required && <span className="text-brand" aria-hidden="true"> *</span>}
      </label>
      {cloneElement(children, { id, 'aria-invalid': Boolean(message), 'aria-describedby': message || hint ? `${id}-info` : undefined })}
      {(message || hint) && (
        <p id={`${id}-info`} className={`mt-1.5 text-xs ${message ? 'text-danger' : 'text-muted'}`}>{message || hint}</p>
      )}
    </div>
  );
}
