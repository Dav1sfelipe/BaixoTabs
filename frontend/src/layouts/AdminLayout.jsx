import { ChartColumn, Disc3, ExternalLink, LayoutDashboard, LogOut, Menu, Music2, Tag, UserCog, Users, X } from 'lucide-react';
import { Suspense, useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Avatar } from '../components/Header.jsx';
import { Logo } from '../components/Logo.jsx';
import { Spinner } from '../components/States.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';

const LINKS = [
  ['/admin', 'Dashboard', LayoutDashboard], ['/admin/musicas', 'Músicas', Music2], ['/admin/artistas', 'Artistas', Users],
  ['/admin/albuns', 'Álbuns', Disc3], ['/admin/generos', 'Gêneros', Tag], ['/admin/usuarios', 'Usuários', UserCog], ['/admin/estatisticas', 'Estatísticas', ChartColumn]
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);
  const item = 'flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition';

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 flex h-[72px] items-center justify-between border-b border-line bg-canvas/95 px-4 backdrop-blur sm:px-6">
        <div className="flex items-center gap-2">
          <button type="button" className="icon-btn lg:hidden" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Menu do painel">{open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}</button>
          <Logo to="/admin" tagline="Painel Administrativo" />
        </div>
        <Link to="/perfil" className="flex items-center gap-3 rounded-lg p-1 text-sm hover:text-brand"><Avatar name={user.name} /><span className="hidden sm:block">Olá, {user.name.split(' ')[0]}!</span></Link>
      </header>
      <div className="flex">
        {open && <button type="button" aria-label="Fechar menu" className="fixed inset-0 z-20 bg-black/60 lg:hidden" onClick={() => setOpen(false)} />}
        <nav aria-label="Painel" className={`fixed bottom-0 top-[72px] z-30 w-60 shrink-0 flex-col gap-1 overflow-y-auto border-r border-line bg-canvas p-4 lg:sticky lg:flex lg:h-[calc(100vh-72px)] ${open ? 'flex' : 'hidden'}`}>
          {LINKS.map(([to, label, Icon]) => (
            <NavLink key={to} to={to} end={to === '/admin'} className={({ isActive }) => `${item} ${isActive ? 'bg-brand/15 text-brand shadow-[inset_3px_0_0] shadow-brand' : 'text-ink/85 hover:bg-surface'}`}>
              <Icon className="h-5 w-5" /> {label}
            </NavLink>
          ))}
          <div className="mt-3 border-t border-line pt-3">
            <Link to="/" className={`${item} text-ink/85 hover:bg-surface`}><ExternalLink className="h-5 w-5" /> Ver o site</Link>
            <button type="button" className={`${item} w-full text-ink/85 hover:bg-surface`} onClick={async () => { navigate('/'); await logout(); }}><LogOut className="h-5 w-5" /> Sair</button>
          </div>
        </nav>
        <main key={pathname} className="min-w-0 flex-1 animate-enter p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-6xl"><Suspense fallback={<Spinner />}><Outlet /></Suspense></div>
        </main>
      </div>
    </div>
  );
}
