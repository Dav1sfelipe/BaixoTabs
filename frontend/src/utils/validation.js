/** Mesmas regras conferidas pela API, para avisar antes do envio. */
export const required = (message) => ({ validate: (value) => Boolean(String(value ?? '').trim()) || message });
export const emailRules = { required: 'Informe o e-mail.', pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Informe um e-mail válido.' } };
export const passwordRules = {
  required: 'Informe a senha.',
  minLength: { value: 8, message: 'A senha deve ter pelo menos 8 caracteres.' },
  validate: (value) => (/\p{L}/u.test(value) && /\d/.test(value)) || 'Use letras e números na senha.'
};
export const nameRules = { ...required('Informe seu nome.'), minLength: { value: 2, message: 'O nome deve ter pelo menos 2 caracteres.' }, maxLength: { value: 80, message: 'Use no máximo 80 caracteres.' } };
