import { Music2, UserRound } from 'lucide-react';
import { useState } from 'react';
import { mediaUrl } from '../services/api.js';

/** Imagem com substituto quando nao ha arquivo ou ele falha ao carregar. */
export function Cover({ src, alt = '', className = '', artist = false, eager = false }) {
  const [failed, setFailed] = useState(null);
  const Icon = artist ? UserRound : Music2;
  if (!src || failed === src) {
    return (
      <div className={`flex items-center justify-center bg-raised text-muted ${className}`} role={alt ? 'img' : undefined} aria-label={alt || undefined}>
        <Icon className="h-1/3 max-h-12 w-1/3 max-w-12" />
      </div>
    );
  }
  return (
    <img src={mediaUrl(src)} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" onError={() => setFailed(src)} className={`object-cover ${className}`} />
  );
}
