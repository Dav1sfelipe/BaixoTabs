import { Heart, KeyRound, LayoutDashboard, UserRound } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { Field } from '../components/Field.jsx';
import { FormError, SubmitButton } from '../components/FormMessage.jsx';
import { Avatar } from '../components/Header.jsx';
import { PasswordInput } from '../components/PasswordInput.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';
import { useFavorites } from '../contexts/FavoritesContext.jsx';
import { useToast } from '../contexts/ToastContext.jsx';
import { usePageMeta } from '../hooks/usePageMeta.js';
import { useSubmit } from '../hooks/useSubmit.js';
import * as authService from '../services/authService.js';
import { formatDate, plural } from '../utils/labels.js';
import { nameRules, passwordRules } from '../utils/validation.js';

function NameForm() {
  const { user, setUser } = useAuth();
  const toast = useToast();
  const form = useForm({ defaultValues: { name: user.name } });
  const { onSubmit, message, busy, errors } = useSubmit(form, async (values) => {
    const updated = await authService.updateProfile(values);
    setUser(updated);
    form.reset({ name: updated.name });
    toast.success('Perfil atualizado.');
  });
  return (
    <form onSubmit={onSubmit} noValidate className="card space-y-4 p-5 sm:p-6">
      <h2 className="flex items-center gap-2.5 font-bold"><UserRound className="h-5 w-5 text-brand" /> Seus dados</h2>
      <FormError>{message}</FormError>
      <Field label="Nome" error={errors.name}><input className="field" autoComplete="name" {...form.register('name', nameRules)} /></Field>
      <Field label="E-mail" hint="O e-mail identifica a sua conta e não pode ser alterado."><input className="field opacity-60" value={user.email} readOnly /></Field>
      <SubmitButton busy={busy}>Salvar</SubmitButton>
    </form>
  );
}

function PasswordForm() {
  const toast = useToast();
  const form = useForm({ defaultValues: { currentPassword: '', password: '', confirmation: '' } });
  const { onSubmit, message, busy, errors } = useSubmit(form, async ({ currentPassword, password }) => {
    await authService.changePassword({ currentPassword, password });
    form.reset();
    toast.success('Senha alterada. Os outros aparelhos foram desconectados.');
  });
  return (
    <form onSubmit={onSubmit} noValidate className="card space-y-4 p-5 sm:p-6">
      <h2 className="flex items-center gap-2.5 font-bold"><KeyRound className="h-5 w-5 text-brand" /> Alterar senha</h2>
      <FormError>{message}</FormError>
      <Field label="Senha atual" error={errors.currentPassword}><PasswordInput autoComplete="current-password" {...form.register('currentPassword', { required: 'Informe a senha atual.' })} /></Field>
      <Field label="Nova senha" error={errors.password} hint="Pelo menos 8 caracteres, com letras e números."><PasswordInput autoComplete="new-password" {...form.register('password', passwordRules)} /></Field>
      <Field label="Confirmar nova senha" error={errors.confirmation}>
        <PasswordInput autoComplete="new-password" {...form.register('confirmation', { validate: (value, all) => value === all.password || 'As senhas não são iguais.' })} />
      </Field>
      <SubmitButton busy={busy}>Alterar senha</SubmitButton>
    </form>
  );
}

export default function Profile() {
  usePageMeta('Meu perfil', undefined, { noindex: true });
  const { user, isAdmin } = useAuth();
  const { songs } = useFavorites();
  return (
    <div className="container-page max-w-5xl py-8 sm:py-10">
      <div className="card flex flex-wrap items-center gap-5 p-5 sm:p-6">
        <Avatar name={user.name} className="h-16 w-16 text-2xl" />
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-2xl font-bold">{user.name}</h1>
          <p className="text-sm text-muted">{isAdmin ? 'Administrador' : 'Usuário'} desde {formatDate(user.createdAt)}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/favoritos" className="btn-outline"><Heart className="h-4 w-4 text-brand" /> {plural(songs.length, 'favorita', 'favoritas')}</Link>
          {isAdmin && <Link to="/admin" className="btn-outline"><LayoutDashboard className="h-4 w-4 text-brand" /> Painel</Link>}
        </div>
      </div>
      <div className="mt-6 grid items-start gap-6 md:grid-cols-2"><NameForm /><PasswordForm /></div>
    </div>
  );
}
