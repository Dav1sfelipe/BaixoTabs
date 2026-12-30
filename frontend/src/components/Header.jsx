import { ChevronDown, Heart, LayoutDashboard, LogOut, Menu, Search, UserRound, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.jsx';
import { useToast } from '../contexts/ToastContext.jsx';
import { Logo } from './Logo.jsx';
import { SearchForm } from './SearchForm.jsx';

const LINKS = [
  ['/', 'Início'], ['/musicas', 'Músicas'], ['/artistas', 'Artistas'],
  ['/generos', 'Gêneros'], ['/favoritos', 'Favoritos'], ['/sobre', 'Sobre']
];

export function Avatar({ name, className = 'h-9 w-9 text-sm' }) {
  return (
    <span className={`flex shrink-0 items-center justify-center rounded-full border border-brand/50 bg-brand/15 font-semibold uppercase text-brand ${className}`} aria-hidden="true">
      {name.charAt(0)}
    </span>
  );
}

function AccountMenu() {
  const { user, status, isAdmin, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const box = useRef(null);
  const toast = useToast();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return undefined;
    const close = (event) => (event.key === 'Escape' || (event.type === 'mousedown' && !box.current.contains(event.target))) && setOpen(false);
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', close);
    };
  }, [open]);

  if (status === 'loading') return <span className="h-9 w-9 animate-pulse rounded-full bg-raised" />;
  if (!user) {
    return (
      <Link to="/entrar" className="btn-outline px-3 sm:px-4">
        <UserRound className="h-4 w-4" />
        Entrar
      </Link>
    );
  }
  const item = 'flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition hover:bg-raised';
  return (
    <div ref={box} className="relative">
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-label={`Conta de ${user.name}`} className="flex items-center gap-1.5 rounded-full">
        <Avatar name={user.name} />
        <ChevronDown className={`hidden h-4 w-4 text-muted transition sm:block ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="absolute right-0 top-12 w-60 animate-enter rounded-xl border border-line bg-surface p-2 shadow-xl shadow-black/40">
          <div className="mb-1 border-b border-line px-3 pb-3 pt-1.5">
            <p className="truncate text-sm font-semibold">{user.name}</p>
            <p className="truncate text-xs text-muted">{user.email}</p>
          </div>
          <Link to="/perfil" className={item}><UserRound className="h-4 w-4 text-brand" /> Meu perfil</Link>
          <Link to="/favoritos" className={item}><Heart className="h-4 w-4 text-brand" /> Favoritos</Link>
          {isAdmin && <Link to="/admin" className={item}><LayoutDashboard className="h-4 w-4 text-brand" /> Painel administrativo</Link>}
          <button
            type="button"
            className={item}
            onClick={async () => {
              await logout();
              toast.success('Você saiu da sua conta.');
              navigate('/');
            }}
          >
            <LogOut className="h-4 w-4 text-brand" /> Sair
          </button>
        </div>
      )}
    </div>
  );
}

export function Header() {
  const [panel, setPanel] = useState(null);
  const { pathname, search } = useLocation();
  useEffect(() => setPanel(null), [pathname, search]);
  const toggle = (name) => setPanel(panel === name ? null : name);

  return (
    <header className="no-print sticky top-0 z-40 border-b border-line bg-canvas/95 backdrop-blur">
      <div className="container-page flex h-[72px] items-center justify-between gap-4">
        <Logo tagline="Cifras e Tablaturas para Contrabaixo" />
        <nav aria-label="Principal" className="hidden h-full items-center gap-1 lg:flex">
          {LINKS.map(([to, label]) => (
            <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => `relative flex h-10 items-center rounded-lg px-3.5 text-sm font-medium transition ${isActive ? 'bg-brand/10 text-brand after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:rounded after:bg-brand' : 'text-ink/85 hover:text-brand'}`}>
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="flex items-center gap-1 sm:gap-2">
          <button type="button" className="icon-btn" onClick={() => toggle('search')} aria-expanded={panel === 'search'} aria-label="Pesquisar">
            {panel === 'search' ? <X className="h-5 w-5" /> : <Search className="h-5 w-5" />}
          </button>
          <AccountMenu />
          <button type="button" className="icon-btn lg:hidden" onClick={() => toggle('menu')} aria-expanded={panel === 'menu'} aria-label="Menu">
            {panel === 'menu' ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>
      {panel === 'search' && (
        <div className="container-page animate-enter pb-4">
          <SearchForm autoFocus onSubmitted={() => setPanel(null)} className="mx-auto max-w-2xl" />
        </div>
      )}
      {panel === 'menu' && (
        <nav aria-label="Menu" className="container-page grid animate-enter gap-1 pb-4 lg:hidden">
          {LINKS.map(([to, label]) => (
            <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => `rounded-lg px-4 py-3 font-medium ${isActive ? 'bg-brand/10 text-brand' : 'hover:bg-surface'}`}>
              {label}
            </NavLink>
          ))}
        </nav>
      )}
    </header>
  );
}
