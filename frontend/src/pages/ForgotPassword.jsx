import { MailCheck } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Field } from '../components/Field.jsx';
import { FormError, SubmitButton } from '../components/FormMessage.jsx';
import { usePageMeta } from '../hooks/usePageMeta.js';
import { useSubmit } from '../hooks/useSubmit.js';
import { AuthCard, AuthLink } from '../layouts/AuthLayout.jsx';
import { forgotPassword } from '../services/authService.js';
import { emailRules } from '../utils/validation.js';

export default function ForgotPassword() {
  usePageMeta('Recuperar senha', undefined, { noindex: true });
  const [sent, setSent] = useState(null);
  const form = useForm();
  const { onSubmit, message, busy, errors } = useSubmit(form, async (values) => setSent((await forgotPassword(values)).message));

  return (
    <AuthCard title="Recuperar senha" subtitle={sent ? null : 'Informe seu e-mail para receber o link de redefinição.'} footer={<AuthLink to="/entrar">Voltar para o login</AuthLink>}>
      {sent ? (
        <div role="status" className="flex gap-3 rounded-lg border border-brand/40 bg-brand/10 p-4 text-sm"><MailCheck className="h-5 w-5 shrink-0 text-brand" /><p>{sent} O link vale por 1 hora.</p></div>
      ) : (
        <form onSubmit={onSubmit} noValidate className="space-y-4">
          <FormError>{message}</FormError>
          <Field label="E-mail" error={errors.email}><input type="email" autoComplete="email" className="field" {...form.register('email', emailRules)} /></Field>
          <SubmitButton busy={busy} className="w-full">Enviar link</SubmitButton>
        </form>
      )}
    </AuthCard>
  );
}
