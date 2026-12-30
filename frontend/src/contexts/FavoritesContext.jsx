import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import * as catalog from '../services/catalogService.js';
import { useAuth } from './AuthContext.jsx';
import { useToast } from './ToastContext.jsx';

const FavoritesContext = createContext(null);
export const useFavorites = () => useContext(FavoritesContext);

export function FavoritesProvider({ children }) {
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [songs, setSongs] = useState([]);
  const [status, setStatus] = useState('idle');
  const userId = user?.id;

  const reload = useCallback(() => {
    if (!userId) {
      setSongs([]);
      setStatus('idle');
      return;
    }
    setStatus('loading');
    catalog.getFavorites().then(
      (items) => {
        setSongs(items);
        setStatus('ready');
      },
      () => setStatus('error')
    );
  }, [userId]);
  useEffect(reload, [reload]);

  const value = useMemo(() => {
    const isFavorite = (id) => songs.some((song) => song.id === id);
    return {
      songs,
      status,
      reload,
      isFavorite,
      toggle: async (song) => {
        if (!userId) {
          toast.error('Entre na sua conta para salvar favoritos.');
          navigate('/entrar', { state: { from: location.pathname + location.search } });
          return;
        }
        const removing = isFavorite(song.id);
        setSongs((list) => (removing ? list.filter((item) => item.id !== song.id) : [song, ...list]));
        try {
          await (removing ? catalog.removeFavorite(song.id) : catalog.addFavorite(song.id));
          toast.success(removing ? 'Removida dos favoritos.' : 'Adicionada aos favoritos.');
        } catch (error) {
          setSongs((list) => (removing ? [song, ...list] : list.filter((item) => item.id !== song.id)));
          toast.error(error.message);
        }
      }
    };
  }, [songs, status, reload, userId, toast, navigate, location]);

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}
