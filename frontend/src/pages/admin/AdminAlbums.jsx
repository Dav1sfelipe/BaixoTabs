import { Plus } from 'lucide-react';
import { useState } from 'react';
import { AdminList, DeleteButton, EditButton, SearchBox } from '../../components/admin/AdminList.jsx';
import { AlbumForm } from '../../components/admin/AlbumForm.jsx';
import { Cover } from '../../components/Cover.jsx';
import { PageHeader } from '../../components/PageHeader.jsx';
import { useAdminList } from '../../hooks/useAdminList.js';
import { useAsync } from '../../hooks/useAsync.js';
import { usePageMeta } from '../../hooks/usePageMeta.js';
import { adminAlbums, adminArtists, listAll } from '../../services/adminService.js';
import { formatNumber } from '../../utils/labels.js';

export default function AdminAlbums() {
  usePageMeta('Gerenciar álbuns', undefined, { noindex: true });
  const { state, query, setQuery, setPage, remove } = useAdminList(adminAlbums);
  const artists = useAsync((signal) => listAll(adminArtists, {}, signal), []);
  const [editing, setEditing] = useState(null);
  const columns = [
    { label: 'Álbum', render: (album) => <div className="flex items-center gap-3"><Cover src={album.coverUrl} className="h-11 w-11 shrink-0 rounded-md" /><span className="font-medium">{album.title}</span></div> },
    { label: 'Artista', render: (album) => album.artist.name },
    { label: 'Ano', className: 'hidden sm:table-cell', render: (album) => album.releaseYear ?? '-' },
    { label: 'Músicas', className: 'hidden sm:table-cell tabular-nums', render: (album) => formatNumber(album.songsCount) }
  ];
  return (
    <>
      <PageHeader title="Álbuns"><button type="button" className="btn-primary" disabled={!artists.data} onClick={() => setEditing({})}><Plus className="h-4 w-4" /> Novo álbum</button></PageHeader>
      <div className="mb-4 flex"><SearchBox value={query} onChange={setQuery} placeholder="Buscar álbum ou artista" /></div>
      <AdminList state={state} columns={columns} onPage={setPage} emptyTitle="Nenhum álbum encontrado" actions={(album) => (
        <>
          <EditButton name={album.title} onClick={() => artists.data && setEditing(album)} />
          <DeleteButton name={album.title} onClick={() => remove(album.id, { title: 'Excluir álbum', message: `“${album.title}” será excluído. As músicas continuam cadastradas, sem álbum.`, success: 'Álbum excluído.' })} />
        </>
      )} />
      {editing && <AlbumForm album={editing.id ? editing : null} artists={artists.data} onClose={() => setEditing(null)} onSaved={state.reload} />}
    </>
  );
}
