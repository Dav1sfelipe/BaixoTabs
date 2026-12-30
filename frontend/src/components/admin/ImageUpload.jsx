import { ImageUp, LoaderCircle, Trash2 } from 'lucide-react';
import { useRef, useState } from 'react';
import { uploadImage } from '../../services/adminService.js';
import { Cover } from '../Cover.jsx';

const MAX_BYTES = 4 * 1024 * 1024;

export function ImageUpload({ label, value, onChange, error, hint, fallback, artist = false }) {
  const input = useRef(null);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState(null);

  const send = async (event) => {
    const file = event.target.files[0];
    event.target.value = '';
    if (!file) return;
    setFailure(null);
    if (file.size > MAX_BYTES) {
      setFailure('A imagem deve ter no máximo 4 MB.');
      return;
    }
    setBusy(true);
    try {
      onChange((await uploadImage(file)).url);
    } catch (uploadError) {
      setFailure(uploadError.message);
    } finally {
      setBusy(false);
    }
  };
  const message = failure || error?.message;
  return (
    <div>
      <p className="mb-1.5 text-sm font-medium">{label}</p>
      <div className="flex items-center gap-4">
        <Cover src={value || fallback} artist={artist} className="h-24 w-24 shrink-0 rounded-xl border border-line" />
        <div>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn-outline" disabled={busy} onClick={() => input.current.click()}>
              {busy ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <ImageUp className="h-4 w-4" />} {value ? 'Trocar' : 'Enviar imagem'}
            </button>
            {value && <button type="button" className="btn-ghost" onClick={() => onChange(null)}><Trash2 className="h-4 w-4" /> Remover</button>}
          </div>
          <p className={`mt-2 text-xs ${message ? 'text-danger' : 'text-muted'}`} role={message ? 'alert' : undefined}>{message || hint || 'PNG, JPG ou WebP, até 4 MB.'}</p>
        </div>
      </div>
      <input ref={input} type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={send} aria-label={label} />
    </div>
  );
}
