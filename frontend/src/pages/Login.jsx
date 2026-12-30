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
import { emailRules } from '../utils/validation.js';

export default function Login() {
  usePageMeta('Entrar', undefined, { noindex: true });
  const { user, login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const { state } = useLocation();
  const destination = state?.from || '/';
  const form = useForm();
  const { onSubmit, message, busy, errors } = useSubmit(form, async (values) => {
    const account = await login(values);
    toast.success(`Olá, ${account.name.split(' ')[0]}!`);
    navigate(destination, { replace: true });
  });
  if (user && !busy) return <Navigate to={destination} replace />;

  return (
    <AuthCard title="Entrar na sua conta" subtitle="Salve suas músicas e continue de onde parou." footer={<>Ainda não tem conta? <AuthLink to="/cadastro" state={state}>Criar conta</AuthLink></>}>
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        <FormError>{message}</FormError>
        <Field label="E-mail" error={errors.email}><input type="email" autoComplete="email" className="field" {...form.register('email', emailRules)} /></Field>
        <Field label="Senha" error={errors.password}><PasswordInput autoComplete="current-password" {...form.register('password', { required: 'Informe a senha.' })} /></Field>
        <p className="text-right text-sm"><AuthLink to="/recuperar-senha">Esqueci minha senha</AuthLink></p>
        <SubmitButton busy={busy} className="w-full">Entrar</SubmitButton>
      </form>
    </AuthCard>
  );
}
