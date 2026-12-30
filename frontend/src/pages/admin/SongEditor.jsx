import { ArrowLeft, ExternalLink, Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Controller, useFieldArray, useForm, useWatch } from 'react-hook-form';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AlbumForm } from '../../components/admin/AlbumForm.jsx';
import { ImageUpload } from '../../components/admin/ImageUpload.jsx';
import { Panel } from '../../components/admin/Panel.jsx';
import { SectionEditor } from '../../components/admin/SectionEditor.jsx';
import { Field } from '../../components/Field.jsx';
import { FormError, SubmitButton } from '../../components/FormMessage.jsx';
import { PageHeader } from '../../components/PageHeader.jsx';
import { Select } from '../../components/Select.jsx';
import { AsyncContent } from '../../components/States.jsx';
import { useConfirm } from '../../contexts/ConfirmContext.jsx';
import { useToast } from '../../contexts/ToastContext.jsx';
import { useAsync } from '../../hooks/useAsync.js';
import { usePageMeta } from '../../hooks/usePageMeta.js';
import { useSubmit } from '../../hooks/useSubmit.js';
import { adminAlbums, adminArtists, adminSongs, listAll } from '../../services/adminService.js';
import { getGenres } from '../../services/catalogService.js';
import { CONTENT_ORIGINS, DIFFICULTY, SECTION_TYPES } from '../../utils/labels.js';
import { parseTime, toTimeInput } from '../../utils/time.js';
import { required } from '../../utils/validation.js';

const KEYS = ['C', 'C#', 'Db', 'D', 'D#', 'Eb', 'E', 'F', 'F#', 'Gb', 'G', 'G#', 'Ab', 'A', 'A#', 'Bb', 'B'];
const TUNINGS = ['E A D G', 'D A D G', 'D G C F', 'Eb Ab Db Gb', 'B E A D G', 'B E A D G C'];
const emptySection = (type) => ({ type, label: '', startMs: '', endMs: '', lyrics: '', tab: '' });

const toForm = (song) => ({
  title: song?.title ?? '', artistId: song?.artist.id ?? '', albumId: song?.album?.id ?? '', genreId: song?.genre?.id ?? '', coverUrl: song?.coverUrl ?? null,
  releaseYear: song?.releaseYear ?? '', tuning: song?.tuning ?? 'E A D G', key: song?.key ?? '', bpm: song?.bpm ?? '', difficulty: song?.difficulty ?? 'iniciante',
  status: song?.status ?? 'draft', contentOrigin: song?.contentOrigin ?? '', rightsNote: song?.rightsNote ?? '',
  video: { url: song?.video?.watchUrl ?? '', title: song?.video?.title ?? '', isSynced: song?.video?.isSynced ?? false },
  sections: song ? song.sections.map(({ type, label, startMs, endMs, lyrics, tab }) => ({ type, label, lyrics, tab, startMs: toTimeInput(startMs), endMs: toTimeInput(endMs) })) : [emptySection('introducao')]
});
const toPayload = (values) => ({ ...values, sections: values.sections.map((section) => ({ ...section, startMs: parseTime(section.startMs), endMs: parseTime(section.endMs) })) });

function EditorForm({ song, artists, genres }) {
  const navigate = useNavigate();
  const toast = useToast();
  const confirm = useConfirm();
  const [addingAlbum, setAddingAlbum] = useState(false);
  const form = useForm({ defaultValues: toForm(song) });
  const { register, control, setValue, getValues, formState } = form;
  const { fields, append, remove, move, insert } = useFieldArray({ control, name: 'sections' });
  const [artistId, albumId, status] = useWatch({ control, name: ['artistId', 'albumId', 'status'] });
  const albums = useAsync((signal) => (artistId ? listAll(adminAlbums, { artistId }, signal) : Promise.resolve([])), [artistId]);
  const album = albums.data?.find((item) => String(item.id) === String(albumId));

  const { onSubmit, message, busy, errors } = useSubmit(form, async (values) => {
    const saved = await adminSongs.save(song?.id, toPayload(values));
    toast.success(saved.status === 'published' ? 'Música salva e publicada.' : 'Rascunho salvo.');
    form.reset(toForm(saved));
    if (!song) navigate(`/admin/musicas/${saved.id}`, { replace: true });
  });

  const { isDirty } = formState;
  useEffect(() => {
    if (!isDirty) return undefined;
    const warn = (event) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [isDirty]);

  // Os albuns carregam depois do formulario: reaplica a selecao quando as opcoes existem.
  useEffect(() => {
    if (albums.data && !albums.loading) setValue('albumId', albums.data.some((item) => String(item.id) === String(getValues('albumId'))) ? getValues('albumId') : '');
  }, [albums.data, albums.loading, getValues, setValue]);

  const leave = async () => {
    if (!isDirty || (await confirm({ title: 'Sair sem salvar?', message: 'As alterações feitas nesta música serão perdidas.', confirmLabel: 'Sair sem salvar' }))) navigate('/admin/musicas');
  };
  const removeSection = async (index, name) => {
    const { lyrics, tab } = getValues(`sections.${index}`);
    if ((lyrics || tab) && !(await confirm({ title: 'Excluir trecho', message: `A letra e a tablatura de “${name}” serão removidas ao salvar a música.` }))) return;
    remove(index);
  };
  const nextType = () => {
    const used = getValues('sections').map((section) => section.type);
    return Object.keys(SECTION_TYPES).find((type) => !used.includes(type)) ?? 'verso';
  };

  return (
    <>
    <form onSubmit={onSubmit} noValidate className="space-y-5 pb-24">
      <PageHeader title={song ? song.title : 'Nova música'} subtitle={song ? `Endereço: /musicas/${song.slug}` : 'Preencha os dados e monte a tablatura por trechos.'}>
        <div className="flex gap-2">
          <button type="button" className="btn-ghost" onClick={leave}><ArrowLeft className="h-4 w-4" /> Voltar</button>
          {song?.status === 'published' && <Link to={`/musicas/${song.slug}`} target="_blank" className="btn-outline"><ExternalLink className="h-4 w-4" /> Ver no site</Link>}
        </div>
      </PageHeader>
      <FormError>{message}</FormError>

      <Panel title="Dados da música">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Field className="sm:col-span-2" label="Nome da música" required error={errors.title}><input className="field" maxLength={140} {...register('title', required('Informe o nome da música.'))} /></Field>
          <Field className="sm:col-span-2" label="Artista" required error={errors.artistId}>
            <Select className="w-full" {...register('artistId', required('Selecione o artista.'))}><option value="">Selecione</option>{artists.map((artist) => <option key={artist.id} value={artist.id}>{artist.name}</option>)}</Select>
          </Field>
          <div className="flex items-end gap-2 sm:col-span-2">
            <Field className="min-w-0 flex-1" label="Álbum" error={errors.albumId}>
              <Select className="w-full" disabled={!artistId} {...register('albumId')}><option value="">{artistId ? 'Sem álbum' : 'Selecione o artista primeiro'}</option>{albums.data?.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}</Select>
            </Field>
            <button type="button" className="btn-outline h-11" disabled={!artistId} onClick={() => setAddingAlbum(true)}><Plus className="h-4 w-4" /> Novo</button>
          </div>
          <Field label="Gênero" error={errors.genreId}><Select className="w-full" {...register('genreId')}><option value="">Não informado</option>{genres.map((genre) => <option key={genre.id} value={genre.id}>{genre.name}</option>)}</Select></Field>
          <Field label="Ano de lançamento" error={errors.releaseYear}><input type="number" inputMode="numeric" className="field" {...register('releaseYear')} /></Field>
          <Field className="sm:col-span-2 lg:col-span-1" label="Afinação" error={errors.tuning} hint="Da corda grave para a aguda."><input className="field font-mono" list="afinacoes" maxLength={30} {...register('tuning', required('Informe a afinação.'))} /></Field>
          <datalist id="afinacoes">{TUNINGS.map((tuning) => <option key={tuning} value={tuning} />)}</datalist>
          <Field label="Tonalidade" error={errors.key}><Select className="w-full" {...register('key')}><option value="">Não informada</option>{KEYS.flatMap((key) => [key, `${key}m`]).map((key) => <option key={key} value={key}>{key}</option>)}</Select></Field>
          <Field label="BPM" error={errors.bpm}><input type="number" inputMode="numeric" min={20} max={400} className="field" {...register('bpm')} /></Field>
          <Field label="Dificuldade" error={errors.difficulty}><Select className="w-full" {...register('difficulty')}>{Object.entries(DIFFICULTY).map(([value, { label }]) => <option key={value} value={value}>{label}</option>)}</Select></Field>
        </div>
        <div className="mt-5"><Controller name="coverUrl" control={control} render={({ field }) => <ImageUpload label="Capa" value={field.value} onChange={field.onChange} error={errors.coverUrl} fallback={album?.coverUrl} hint="PNG, JPG ou WebP, até 4 MB. Sem imagem própria, usa a capa do álbum." />} /></div>
      </Panel>

      <section className="space-y-4" aria-labelledby="titulo-trechos">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div><h2 id="titulo-trechos" className="text-xl font-bold">Letra e tablatura</h2><p className="mt-1 text-sm text-muted">Cada trecho guarda a sua própria letra e tablatura.</p></div>
        </div>
        {fields.map((field, index) => (
          <SectionEditor key={field.id} index={index} total={fields.length} form={form} onMove={move} onRemove={removeSection} onDuplicate={(position) => insert(position + 1, { ...getValues(`sections.${position}`), startMs: '', endMs: '' })} />
        ))}
        <button type="button" className="btn-outline w-full border-dashed py-3" disabled={fields.length >= 40} onClick={() => append(emptySection(nextType()))}><Plus className="h-4 w-4" /> Adicionar trecho</button>
      </section>

      <div className="grid items-start gap-5 lg:grid-cols-2">
        <Panel title="Vídeo">
          <div className="space-y-4">
            <Field label="Link do YouTube ou Vimeo" error={errors.video?.url} hint="Use somente vídeos com incorporação permitida pelo dono."><input type="url" className="field" placeholder="https://www.youtube.com/watch?v=..." {...register('video.url')} /></Field>
            <Field label="Legenda" error={errors.video?.title}><input className="field" maxLength={140} {...register('video.title')} /></Field>
            <label className="flex items-start gap-3 text-sm">
              <input type="checkbox" className="mt-0.5 h-4 w-4 accent-brand" {...register('video.isSynced')} />
              <span>Os tempos dos trechos correspondem a este vídeo<span className="block text-xs text-muted">Destaca o trecho atual durante a reprodução. Exige o início dos trechos.</span></span>
            </label>
            {errors.video?.isSynced && <p className="text-xs text-danger">{errors.video.isSynced.message}</p>}
          </div>
        </Panel>
        <Panel title="Direitos e publicação">
          <div className="space-y-4">
            <Field label="Origem do conteúdo" required={status === 'published'} error={errors.contentOrigin} hint="Publique somente o que for próprio, licenciado, autorizado ou de domínio público.">
              <Select className="w-full" {...register('contentOrigin', { validate: (value, all) => all.status !== 'published' || Boolean(value) || 'Declare a origem do conteúdo para publicar.' })}><option value="">Não declarada</option>{Object.entries(CONTENT_ORIGINS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</Select>
            </Field>
            <Field label="Observação sobre os direitos" error={errors.rightsNote}><textarea rows={2} maxLength={500} className="field" placeholder="Autor, licença ou autorização" {...register('rightsNote')} /></Field>
            <Field label="Situação" error={errors.status}><Select className="w-full" {...register('status')}><option value="draft">Rascunho (visível só no painel)</option><option value="published">Publicada</option></Select></Field>
          </div>
        </Panel>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-10 border-t border-line bg-canvas/95 px-4 py-3 backdrop-blur sm:px-6 lg:left-60">
        <div className="mx-auto flex max-w-6xl items-center justify-end gap-4">
          <span className="text-sm text-muted">{isDirty ? 'Alterações não salvas' : song ? 'Tudo salvo' : ''}</span>
          <SubmitButton busy={busy}>{status === 'published' ? 'Salvar e publicar' : 'Salvar rascunho'}</SubmitButton>
        </div>
      </div>
    </form>
    {addingAlbum && <AlbumForm artists={artists} artistId={artistId} onClose={() => setAddingAlbum(false)} onSaved={(saved) => { setValue('albumId', saved.id, { shouldDirty: true }); albums.reload(); }} />}
    </>
  );
}

export default function SongEditor() {
  const { id } = useParams();
  usePageMeta(id ? 'Editar música' : 'Nova música', undefined, { noindex: true });
  const state = useAsync(async (signal) => {
    const [song, artists, genres] = await Promise.all([id ? adminSongs.get(id, signal) : null, listAll(adminArtists, {}, signal), getGenres(signal)]);
    return { song, artists, genres };
  }, [id]);
  return <AsyncContent {...state}>{({ song, artists, genres }) => <EditorForm key={song?.id ?? 'nova'} {...{ song, artists, genres }} />}</AsyncContent>;
}
