import { Share2 } from 'lucide-react';
import { useToast } from '../contexts/ToastContext.jsx';
import { sharePage } from '../utils/share.js';

export function ShareButton({ title }) {
  const toast = useToast();
  const share = async () => {
    try {
      const message = await sharePage(title);
      if (message) toast.success(message);
    } catch {
      toast.error('Não foi possível copiar. Copie o endereço na barra do navegador.');
    }
  };
  return <button type="button" className="btn-outline" onClick={share}><Share2 className="h-4 w-4" /> Compartilhar</button>;
}
