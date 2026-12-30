import { createContext, useCallback, useContext, useState } from 'react';
import { Modal } from '../components/Modal.jsx';

const ConfirmContext = createContext(null);
/** const confirm = useConfirm(); if (await confirm({ title, message })) ... */
export const useConfirm = () => useContext(ConfirmContext);

export function ConfirmProvider({ children }) {
  const [request, setRequest] = useState(null);
  const confirm = useCallback((options) => new Promise((resolve) => setRequest({ ...options, resolve })), []);
  const answer = (value) => {
    request.resolve(value);
    setRequest(null);
  };

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      {request && (
        <Modal title={request.title} onClose={() => answer(false)} size="sm">
          <p className="text-sm leading-relaxed text-muted">{request.message}</p>
          <div className="mt-6 flex justify-end gap-2">
            <button type="button" className="btn-outline" onClick={() => answer(false)} data-autofocus>
              Cancelar
            </button>
            <button type="button" className={request.danger === false ? 'btn-primary' : 'btn-danger'} onClick={() => answer(true)}>
              {request.confirmLabel || 'Excluir'}
            </button>
          </div>
        </Modal>
      )}
    </ConfirmContext.Provider>
  );
}
