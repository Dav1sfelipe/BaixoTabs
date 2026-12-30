import { Link } from 'react-router-dom';
import { usePageMeta } from '../hooks/usePageMeta.js';

export default function NotFound({ title = 'Página não encontrada' }) {
  usePageMeta(title, undefined, { noindex: true });
  return (
    <div className="container-page flex flex-col items-center gap-4 py-20 text-center">
      <pre className="tab-text text-left text-sm text-brand sm:text-lg" aria-hidden="true">{'G|---------------|\nD|---------------|\nA|--4----0----4--|\nE|---------------|'}</pre>
      <p className="text-sm font-semibold text-muted">Erro 404</p>
      <h1 className="text-3xl font-bold">{title}</h1>
      <p className="max-w-md text-muted">O endereço pode ter mudado ou o conteúdo não está mais disponível.</p>
      <div className="mt-2 flex flex-wrap justify-center gap-3">
        <Link to="/" className="btn-primary">Ir para o início</Link>
        <Link to="/busca" className="btn-outline">Buscar uma música</Link>
      </div>
    </div>
  );
}
