import { Plus } from 'lucide-react';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { AdminList, DeleteButton, EditButton, SearchBox } from '../../components/admin/AdminList.jsx';
import { ImageUpload } from '../../components/admin/ImageUpload.jsx';
import { Cover } from '../../components/Cover.jsx';
import { Field } from '../../components/Field.jsx';
import { FormError, SubmitButton } from '../../components/FormMessage.jsx';
import { Modal } from '../../components/Modal.jsx';
import { PageHeader } from '../../components/PageHeader.jsx';
import { Select } from '../../components/Select.jsx';
import { useConfirm } from '../../contexts/ConfirmContext.jsx';
import { useToast } from '../../contexts/ToastContext.jsx';
import { useAdminList } from '../../hooks/useAdminList.js';
import { useAsync } from '../../hooks/useAsync.js';
import { usePageMeta } from '../../hooks/usePageMeta.js';
import { useSubmit } from '../../hooks/useSubmit.js';
import { adminArtists, adminSongs, listAll } from '../../services/adminService.js';
import { getGenres } from '../../services/catalogService.js';
import { formatNumber } from '../../utils/labels.js';
import { required } from '../../utils/validation.js';

function ArtistSongs({ artist, onChanged }) {
  const songs = useAsync((signal) => listAll(adminSongs, {}, signal), [artist.id]);
  const [selected, setSelected] = useState('');
  const [busy, setBusy] = useState(false);
  const confirm = useConfirm();
  const toast = useToast();
  const own = songs.data?.filter((song) => song.artist.id === artist.id) ?? [];
  const others = songs.data?.filter((song) => song.artist.id !== artist.id) ?? [];

  const associate = async () => {
    const song = others.find((item) => String(item.id) === selected);
    if (!song) return;
    const accepted = await confirm({ title: 'Associar música', message: `“${song.title}” deixará de pertencer a ${song.artist.name}${song.album ? ` e sairá do álbum ${song.album.title}` : ''}.`, confirmLabel: 'Associar', danger: false });
    if (!accepted) return;
    setBusy(true);
    try {
      await adminArtists.associateSong(artist.id, song.id);
      toast.success(`Música associada a ${artist.name}.`);
      setSelected('');
      songs.reload();
      onChanged();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="mt-6 border-t border-line pt-5">
      <h3 className="text-sm font-semibold">Músicas associadas</h3>
      <ul className="mt-2 flex flex-wrap gap-2">{own.map((song) => <li key={song.id} className="chip">{song.title}</li>)}{songs.data && !own.length && <li className="text-sm text-muted">Nenhuma ainda.</li>}</ul>
      <div className="mt-3 flex gap-2">
        <Select className="min-w-0 flex-1" aria-label="Música para associar" value={selected} onChange={(event) => setSelected(event.target.value)}>
          <option value="">Escolha uma música de outro artista</option>
          {others.map((song) => <option key={song.id} value={song.id}>{song.title} ({song.artist.name})</option>)}
        </Select>
        <button type="button" className="btn-outline" disabled={!selected || busy} onClick={associate}>Associar</button>
      </div>
    </div>
  );
}

function ArtistForm({ artist, genres, onClose, onSaved }) {
  const toast = useToast();
  const form = useForm({ defaultValues: { name: artist?.name ?? '', bio: artist?.bio ?? '', imageUrl: artist?.imageUrl ?? null, genreId: artist?.genre?.id ?? '' } });
  const { onSubmit, message, busy, errors } = useSubmit(form, async (values) => {
    await adminArtists.save(artist?.id, values);
    toast.success(artist ? 'Artista atualizado.' : 'Artista cadastrado.');
    onSaved();
    onClose();
  });
  return (
    <Modal title={artist ? 'Editar artista' : 'Novo artista'} onClose={onClose}>
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        <FormError>{message}</FormError>
        <Controller name="imageUrl" control={form.control} render={({ field }) => <ImageUpload label="Imagem de destaque" artist value={field.value} onChange={field.onChange} error={errors.imageUrl} />} />
        <Field label="Nome" required error={errors.name}><input className="field" maxLength={120} data-autofocus {...form.register('name', required('Informe o nome do artista.'))} /></Field>
        <Field label="Gênero principal" error={errors.genreId}><Select key={genres.length} className="w-full" {...form.register('genreId')}><option value="">Não informado</option>{genres.map((genre) => <option key={genre.id} value={genre.id}>{genre.name}</option>)}</Select></Field>
        <Field label="Biografia" error={errors.bio}><textarea rows={5} maxLength={4000} className="field" {...form.register('bio')} /></Field>
        <div className="flex justify-end gap-2"><button type="button" className="btn-outline" onClick={onClose}>Cancelar</button><SubmitButton busy={busy}>Salvar</SubmitButton></div>
      </form>
      {artist && <ArtistSongs artist={artist} onChanged={onSaved} />}
    </Modal>
  );
}

export default function AdminArtists() {
  usePageMeta('Gerenciar artistas', undefined, { noindex: true });
  const { state, query, setQuery, setPage, remove } = useAdminList(adminArtists);
  const genres = useAsync((signal) => getGenres(signal), []);
  const [editing, setEditing] = useState(null);
  const columns = [
    { label: 'Artista', render: (artist) => <div className="flex items-center gap-3"><Cover src={artist.imageUrl} artist className="h-11 w-11 shrink-0 rounded-full" /><span className="font-medium">{artist.name}</span></div> },
    { label: 'Gênero', className: 'hidden sm:table-cell', render: (artist) => artist.genre?.name ?? '-' },
    { label: 'Músicas', className: 'tabular-nums', render: (artist) => formatNumber(artist.songsCount) },
    { label: 'Acessos', className: 'hidden md:table-cell tabular-nums', render: (artist) => formatNumber(artist.views) }
  ];
  return (
    <>
      <PageHeader title="Artistas"><button type="button" className="btn-primary" onClick={() => setEditing({})}><Plus className="h-4 w-4" /> Novo artista</button></PageHeader>
      <div className="mb-4 flex"><SearchBox value={query} onChange={setQuery} placeholder="Buscar artista" /></div>
      <AdminList state={state} columns={columns} onPage={setPage} emptyTitle="Nenhum artista encontrado" actions={(artist) => (
        <>
          <EditButton name={artist.name} onClick={() => setEditing(artist)} />
          <DeleteButton name={artist.name} onClick={() => remove(artist.id, { title: 'Excluir artista', message: `“${artist.name}” e seus álbuns serão excluídos. Artistas com músicas não podem ser excluídos.`, success: 'Artista excluído.' })} />
        </>
      )} />
      {editing && <ArtistForm artist={editing.id ? editing : null} genres={genres.data ?? []} onClose={() => setEditing(null)} onSaved={state.reload} />}
    </>
  );
}
