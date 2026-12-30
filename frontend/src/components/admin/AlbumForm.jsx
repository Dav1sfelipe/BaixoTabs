import { Controller, useForm } from 'react-hook-form';
import { useToast } from '../../contexts/ToastContext.jsx';
import { useSubmit } from '../../hooks/useSubmit.js';
import { adminAlbums } from '../../services/adminService.js';
import { required } from '../../utils/validation.js';
import { Field } from '../Field.jsx';
import { FormError, SubmitButton } from '../FormMessage.jsx';
import { Modal } from '../Modal.jsx';
import { Select } from '../Select.jsx';
import { ImageUpload } from './ImageUpload.jsx';

/** Usado na pagina de albuns e dentro do editor de musicas (com artista definido). */
export function AlbumForm({ album, artists, artistId, onClose, onSaved }) {
  const toast = useToast();
  const form = useForm({ defaultValues: { title: album?.title ?? '', artistId: album?.artist.id ?? artistId ?? '', releaseYear: album?.releaseYear ?? '', coverUrl: album?.coverUrl ?? null } });
  const { onSubmit, message, busy, errors } = useSubmit(form, async (values) => {
    const saved = await adminAlbums.save(album?.id, values);
    toast.success(album ? 'Álbum atualizado.' : 'Álbum cadastrado.');
    onSaved(saved);
    onClose();
  });
  return (
    <Modal title={album ? 'Editar álbum' : 'Novo álbum'} onClose={onClose}>
      <form onSubmit={(event) => { event.stopPropagation(); onSubmit(event); }} noValidate className="space-y-4">
        <FormError>{message}</FormError>
        <Controller name="coverUrl" control={form.control} render={({ field }) => <ImageUpload label="Capa" value={field.value} onChange={field.onChange} error={errors.coverUrl} />} />
        <Field label="Nome do álbum" required error={errors.title}><input className="field" maxLength={140} data-autofocus {...form.register('title', required('Informe o nome do álbum.'))} /></Field>
        <div className="grid gap-4 sm:grid-cols-[1fr_120px]">
          <Field label="Artista" required error={errors.artistId}>
            <Select className="w-full" {...form.register('artistId', required('Selecione o artista.'))}><option value="">Selecione</option>{artists.map((artist) => <option key={artist.id} value={artist.id}>{artist.name}</option>)}</Select>
          </Field>
          <Field label="Ano" error={errors.releaseYear}><input type="number" inputMode="numeric" className="field" {...form.register('releaseYear')} /></Field>
        </div>
        <div className="flex justify-end gap-2"><button type="button" className="btn-outline" onClick={onClose}>Cancelar</button><SubmitButton busy={busy}>Salvar</SubmitButton></div>
      </form>
    </Modal>
  );
}
