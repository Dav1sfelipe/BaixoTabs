import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { setSessionExpiredHandler, tokenStore } from '../services/api.js';
import * as authService from '../services/authService.js';
import { useToast } from './ToastContext.jsx';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const toast = useToast();
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState(tokenStore.get() ? 'loading' : 'ready');

  const clear = useCallback(() => {
    tokenStore.clear();
    setUser(null);
  }, []);

  useEffect(() => {
    setSessionExpiredHandler(() => {
      clear();
      toast.error('Sua sessão expirou. Entre novamente.');
    });
  }, [clear, toast]);

  const restore = useCallback(() => {
    if (!tokenStore.get()) return;
    setStatus('loading');
    authService.getMe().then(
      (data) => {
        setUser(data);
        setStatus('ready');
      },
      // Sem conexao, o token e mantido para uma nova tentativa.
      (error) => setStatus(error.status === 401 ? 'ready' : 'error')
    );
  }, []);
  useEffect(restore, [restore]);

  const value = useMemo(() => {
    const start = ({ token, user: account }) => {
      tokenStore.set(token);
      setUser(account);
      setStatus('ready');
      return account;
    };
    return {
      user,
      status,
      isAdmin: user?.role === 'admin',
      retry: restore,
      setUser,
      login: async (body) => start(await authService.login(body)),
      register: async (body) => start(await authService.register(body)),
      logout: async () => {
        // Mesmo sem conexao, o acesso neste aparelho e encerrado.
        await authService.logout().catch(() => {});
        clear();
      }
    };
  }, [user, status, restore, clear]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
