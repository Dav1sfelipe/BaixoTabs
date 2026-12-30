import { useForm } from 'react-hook-form';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Field } from '../components/Field.jsx';
import { FormError, SubmitButton } from '../components/FormMessage.jsx';
import { PasswordInput } from '../components/PasswordInput.jsx';
import { useToast } from '../contexts/ToastContext.jsx';
import { usePageMeta } from '../hooks/usePageMeta.js';
import { useSubmit } from '../hooks/useSubmit.js';
import { AuthCard, AuthLink } from '../layouts/AuthLayout.jsx';
import { resetPassword } from '../services/authService.js';
import { passwordRules } from '../utils/validation.js';

export default function ResetPassword() {
  usePageMeta('Redefinir senha', undefined, { noindex: true });
  const [params] = useSearchParams();
  const token = params.get('token') || '';
  const toast = useToast();
  const navigate = useNavigate();
  const form = useForm();
  const { onSubmit, message, busy, errors } = useSubmit(form, async ({ password }) => {
    await resetPassword({ token, password });
    toast.success('Senha alterada. Entre com a nova senha.');
    navigate('/entrar', { replace: true });
  });

  return (
    <AuthCard title="Criar nova senha" footer={<AuthLink to="/recuperar-senha">Solicitar um novo link</AuthLink>}>
      {token ? (
        <form onSubmit={onSubmit} noValidate className="space-y-4">
          <FormError>{message}</FormError>
          <Field label="Nova senha" error={errors.password} hint="Pelo menos 8 caracteres, com letras e números."><PasswordInput autoComplete="new-password" {...form.register('password', passwordRules)} /></Field>
          <Field label="Confirmar nova senha" error={errors.confirmation}>
            <PasswordInput autoComplete="new-password" {...form.register('confirmation', { validate: (value, all) => value === all.password || 'As senhas não são iguais.' })} />
          </Field>
          <SubmitButton busy={busy} className="w-full">Salvar nova senha</SubmitButton>
        </form>
      ) : <FormError>Este link está incompleto. Solicite um novo.</FormError>}
    </AuthCard>
  );
}
