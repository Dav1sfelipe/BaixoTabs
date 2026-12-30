import { Link } from 'react-router-dom';
import { Logo } from './Logo.jsx';

export function Footer() {
  return (
    <footer className="no-print mt-16 border-t border-line">
      <div className="container-page flex flex-col gap-6 py-8 text-sm text-muted md:flex-row md:items-center md:justify-between">
        <Logo />
        <nav aria-label="Rodapé" className="flex flex-wrap gap-x-6 gap-y-2">
          <Link className="hover:text-brand" to="/musicas">Músicas</Link>
          <Link className="hover:text-brand" to="/artistas">Artistas</Link>
          <Link className="hover:text-brand" to="/generos">Gêneros</Link>
          <Link className="hover:text-brand" to="/sobre#direitos-autorais">Direitos autorais</Link>
        </nav>
        <p>© {new Date().getFullYear()} BaixoTabs</p>
      </div>
    </footer>
  );
}
