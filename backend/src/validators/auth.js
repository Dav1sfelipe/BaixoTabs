import { z } from 'zod';
import { line } from './common.js';

const email = z.string({ error: 'Informe o e-mail.' }).trim().toLowerCase().max(160).pipe(z.email('Informe um e-mail válido.'));

export const newPassword = z.string({ error: 'Informe a senha.' })
  .min(8, 'A senha deve ter pelo menos 8 caracteres.')
  .refine((value) => Buffer.byteLength(value) <= 72, 'A senha é longa demais.')
  .refine((value) => /\p{L}/u.test(value) && /\d/.test(value), 'Use letras e números na senha.');

export const registerBody = z.object({
  name: line(80, 'Informe seu nome.').pipe(z.string().min(2, 'O nome deve ter pelo menos 2 caracteres.')),
  email,
  password: newPassword
});
export const loginBody = z.object({ email, password: z.string({ error: 'Informe a senha.' }).min(1, 'Informe a senha.').max(200) });
export const forgotBody = z.object({ email });
export const resetBody = z.object({ token: z.string().regex(/^[a-f0-9]{64}$/, 'Link inválido.'), password: newPassword });
export const profileBody = z.object({ name: registerBody.shape.name });
export const passwordBody = z.object({
  currentPassword: z.string({ error: 'Informe a senha atual.' }).min(1, 'Informe a senha atual.').max(200),
  password: newPassword
});
