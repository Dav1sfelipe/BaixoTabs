import { CircleAlert, CircleCheck, X } from 'lucide-react';
import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';

const ToastContext = createContext(null);
export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const nextId = useRef(0);

  const dismiss = useCallback((id) => setToasts((list) => list.filter((toast) => toast.id !== id)), []);
  const push = useCallback((type, message) => {
    const id = (nextId.current += 1);
    setToasts((list) => [...list.slice(-2), { id, type, message }]);
    setTimeout(() => dismiss(id), 5000);
  }, [dismiss]);
  const value = useMemo(() => ({ success: (message) => push('success', message), error: (message) => push('error', message) }), [push]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="no-print pointer-events-none fixed inset-x-4 bottom-4 z-[70] flex flex-col items-center gap-2 sm:left-auto sm:right-6 sm:items-end" aria-live="polite">
        {toasts.map(({ id, type, message }) => (
          <div key={id} role={type === 'error' ? 'alert' : 'status'} className="pointer-events-auto flex w-full max-w-sm animate-enter items-start gap-3 rounded-xl border border-line bg-raised p-3.5 text-sm shadow-xl shadow-black/40">
            {type === 'error' ? <CircleAlert className="h-5 w-5 shrink-0 text-danger" /> : <CircleCheck className="h-5 w-5 shrink-0 text-brand" />}
            <p className="flex-1">{message}</p>
            <button type="button" onClick={() => dismiss(id)} className="text-muted hover:text-ink" aria-label="Fechar aviso">
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
