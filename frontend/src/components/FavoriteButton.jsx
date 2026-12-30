import { Heart } from 'lucide-react';
import { useFavorites } from '../contexts/FavoritesContext.jsx';

export function FavoriteButton({ song, withLabel = false }) {
  const { isFavorite, toggle } = useFavorites();
  const active = isFavorite(song.id);
  const label = active ? 'Remover dos favoritos' : 'Adicionar aos favoritos';
  return (
    <button type="button" onClick={() => toggle(song)} aria-pressed={active} aria-label={withLabel ? undefined : `${label}: ${song.title}`} title={label} className={withLabel ? 'btn-outline' : 'icon-btn'}>
      <Heart className={`h-[18px] w-[18px] transition ${active ? 'fill-brand text-brand' : ''}`} />
      {withLabel && (active ? 'Favoritada' : 'Favoritar')}
    </button>
  );
}
