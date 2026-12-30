import { Plus } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { AdminList, DeleteButton, EditButton } from '../../components/admin/AdminList.jsx';
import { Field } from '../../components/Field.jsx';
import { FormError, SubmitButton } from '../../components/FormMessage.jsx';
import { Modal } from '../../components/Modal.jsx';
import { PageHeader } from '../../components/PageHeader.jsx';
import { useConfirm } from '../../contexts/ConfirmContext.jsx';
import { useToast } from '../../contexts/ToastContext.jsx';
import { useAsync } from '../../hooks/useAsync.js';
import { usePageMeta } from '../../hooks/usePageMeta.js';
import { useSubmit } from '../../hooks/useSubmit.js';
import { adminGenres } from '../../services/adminService.js';
import { getGenres } from '../../services/catalogService.js';
import { genreIcon } from '../../utils/genreIcons.js';
import { formatNumber, plural } from '../../utils/labels.js';
import { required } from '../../utils/validation.js';

function GenreForm({ genre, onClose, onSaved }) {
  const toast = useToast();
  const form = useForm({ defaultValues: { name: genre?.name ?? '' } });
  const { onSubmit, message, busy, errors } = useSubmit(form, async (values) => {
    await adminGenres.save(genre?.id, values);
    toast.success(genre ? 'Gênero atualizado.' : 'Gênero criado.');
    onSaved();
    onClose();
  });
  return (
    <Modal title={genre ? 'Editar gênero' : 'Novo gênero'} onClose={onClose} size="sm">
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        <FormError>{message}</FormError>
        <Field label="Nome" required error={errors.name}><input className="field" maxLength={40} data-autofocus {...form.register('name', required('Informe o nome do gênero.'))} /></Field>
        <div className="flex justify-end gap-2"><button type="button" className="btn-outline" onClick={onClose}>Cancelar</button><SubmitButton busy={busy}>Salvar</SubmitButton></div>
      </form>
    </Modal>
  );
}

export default function AdminGenres() {
  usePageMeta('Gerenciar gêneros', undefined, { noindex: true });
  const state = useAsync(async (signal) => ({ items: await getGenres(signal) }), []);
  const [editing, setEditing] = useState(null);
  const confirm = useConfirm();
  const toast = useToast();
  const remove = async (genre) => {
    const impact = genre.songsCount ? `${plural(genre.songsCount, 'música ficará', 'músicas ficarão')} sem gênero.` : 'Nenhuma música publicada usa este gênero.';
    if (!(await confirm({ title: 'Excluir gênero', message: `“${genre.name}” será excluído. ${impact}` }))) return;
    try {
      await adminGenres.remove(genre.id);
      toast.success('Gênero excluído.');
      state.reload();
    } catch (error) {
      toast.error(error.message);
    }
  };
  const columns = [
    { label: 'Gênero', render: (genre) => { const Icon = genreIcon(genre.slug); return <span className="flex items-center gap-3 font-medium"><Icon className="h-5 w-5 text-brand" />{genre.name}</span>; } },
    { label: 'Músicas publicadas', className: 'tabular-nums', render: (genre) => formatNumber(genre.songsCount) }
  ];
  return (
    <>
      <PageHeader title="Gêneros"><button type="button" className="btn-primary" onClick={() => setEditing({})}><Plus className="h-4 w-4" /> Novo gênero</button></PageHeader>
      <AdminList state={state} columns={columns} emptyTitle="Nenhum gênero cadastrado" actions={(genre) => <><EditButton name={genre.name} onClick={() => setEditing(genre)} /><DeleteButton name={genre.name} onClick={() => remove(genre)} /></>} />
      {editing && <GenreForm genre={editing.id ? editing : null} onClose={() => setEditing(null)} onSaved={state.reload} />}
    </>
  );
}
