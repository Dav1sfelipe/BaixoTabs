import { useForm } from 'react-hook-form';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Field } from '../components/Field.jsx';
import { FormError, SubmitButton } from '../components/FormMessage.jsx';
import { PasswordInput } from '../components/PasswordInput.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';
import { useToast } from '../contexts/ToastContext.jsx';
import { usePageMeta } from '../hooks/usePageMeta.js';
import { useSubmit } from '../hooks/useSubmit.js';
import { AuthCard, AuthLink } from '../layouts/AuthLayout.jsx';
import { emailRules, nameRules, passwordRules } from '../utils/validation.js';

export default function Register() {
  usePageMeta('Criar conta', undefined, { noindex: true });
  const { user, register: createAccount } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const { state } = useLocation();
  const destination = state?.from || '/';
  const form = useForm();
  const { onSubmit, message, busy, errors } = useSubmit(form, async ({ name, email, password }) => {
    await createAccount({ name, email, password });
    toast.success('Conta criada. Boas linhas de baixo!');
    navigate(destination, { replace: true });
  });
  if (user && !busy) return <Navigate to={destination} replace />;

  return (
    <AuthCard title="Criar conta" subtitle="É gratuito e leva menos de um minuto." footer={<>Já tem conta? <AuthLink to="/entrar" state={state}>Entrar</AuthLink></>}>
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        <FormError>{message}</FormError>
        <Field label="Nome" error={errors.name}><input autoComplete="name" className="field" {...form.register('name', nameRules)} /></Field>
        <Field label="E-mail" error={errors.email}><input type="email" autoComplete="email" className="field" {...form.register('email', emailRules)} /></Field>
        <Field label="Senha" error={errors.password} hint="Pelo menos 8 caracteres, com letras e números."><PasswordInput autoComplete="new-password" {...form.register('password', passwordRules)} /></Field>
        <Field label="Confirmar senha" error={errors.confirmation}>
          <PasswordInput autoComplete="new-password" {...form.register('confirmation', { validate: (value, all) => value === all.password || 'As senhas não são iguais.' })} />
        </Field>
        <SubmitButton busy={busy} className="w-full">Criar conta</SubmitButton>
      </form>
    </AuthCard>
  );
}
