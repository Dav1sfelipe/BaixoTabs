import { ExternalLink, Plus } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AdminList, DeleteButton, EditButton, SearchBox } from '../../components/admin/AdminList.jsx';
import { StatusBadge } from '../../components/admin/LatestSongs.jsx';
import { Cover } from '../../components/Cover.jsx';
import { PageHeader } from '../../components/PageHeader.jsx';
import { Select } from '../../components/Select.jsx';
import { useAdminList } from '../../hooks/useAdminList.js';
import { usePageMeta } from '../../hooks/usePageMeta.js';
import { adminSongs } from '../../services/adminService.js';
import { DIFFICULTY, formatNumber } from '../../utils/labels.js';

export default function AdminSongs() {
  usePageMeta('Gerenciar músicas', undefined, { noindex: true });
  const navigate = useNavigate();
  const [status, setStatus] = useState('');
  const { state, query, setQuery, setPage, remove } = useAdminList(adminSongs, { status: status || undefined });
  const columns = [
    { label: 'Música', render: (song) => (
      <div className="flex min-w-48 items-center gap-3">
        <Cover src={song.coverUrl} className="h-11 w-11 shrink-0 rounded-md" />
        <div className="min-w-0"><Link to={`/admin/musicas/${song.id}`} className="block font-medium hover:text-brand">{song.title}</Link><span className="text-xs text-muted">{song.artist.name}</span></div>
      </div>
    ) },
    { label: 'Gênero', className: 'hidden md:table-cell', render: (song) => song.genre?.name ?? '-' },
    { label: 'Nível', className: 'hidden lg:table-cell', render: (song) => DIFFICULTY[song.difficulty].label },
    { label: 'Acessos', className: 'hidden sm:table-cell tabular-nums', render: (song) => formatNumber(song.views) },
    { label: 'Situação', render: (song) => <StatusBadge status={song.status} /> }
  ];
  return (
    <>
      <PageHeader title="Músicas"><Link to="/admin/musicas/nova" className="btn-primary"><Plus className="h-4 w-4" /> Nova música</Link></PageHeader>
      <div className="mb-4 flex gap-2">
        <SearchBox value={query} onChange={setQuery} placeholder="Buscar música, artista ou álbum" />
        <Select aria-label="Situação" value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }}><option value="">Todas</option><option value="published">Publicadas</option><option value="draft">Rascunhos</option></Select>
      </div>
      <AdminList
        state={state}
        columns={columns}
        onPage={setPage}
        emptyTitle="Nenhuma música encontrada"
        actions={(song) => (
          <>
            {song.status === 'published' && <Link to={`/musicas/${song.slug}`} className="icon-btn" aria-label={`Ver ${song.title} no site`} title="Ver no site"><ExternalLink className="h-4 w-4" /></Link>}
            <EditButton name={song.title} onClick={() => navigate(`/admin/musicas/${song.id}`)} />
            <DeleteButton name={song.title} onClick={() => remove(song.id, { title: 'Excluir música', message: `“${song.title}” será excluída com suas tablaturas, letras, favoritos e visualizações. Esta ação não pode ser desfeita.`, success: 'Música excluída.' })} />
          </>
        )}
      />
    </>
  );
}
