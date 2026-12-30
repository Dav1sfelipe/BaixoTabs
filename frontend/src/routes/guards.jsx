import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { ErrorState, Spinner } from '../components/States.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';
import NotFound from '../pages/NotFound.jsx';

/** Protecao da interface; a API confere as permissoes novamente em cada requisicao. */
export function RequireAuth({ admin = false }) {
  const { user, status, isAdmin, retry } = useAuth();
  const location = useLocation();
  if (status === 'loading') return <Spinner />;
  if (status === 'error') return <div className="container-page py-10"><ErrorState error={{ message: 'Sem conexão com o servidor.' }} onRetry={retry} /></div>;
  if (!user) return <Navigate to="/entrar" replace state={{ from: location.pathname + location.search }} />;
  if (admin && !isAdmin) return <NotFound />;
  return <Outlet />;
}
