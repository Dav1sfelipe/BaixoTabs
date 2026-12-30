import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

export const isMailConfigured = () => Boolean(env.smtp.host);

let transport;
const getTransport = () =>
  (transport ??= nodemailer.createTransport({
    host: env.smtp.host,
    port: env.smtp.port,
    secure: env.smtp.secure,
    ...(env.smtp.user && { auth: { user: env.smtp.user, pass: env.smtp.pass } })
  }));

export async function sendPasswordReset({ email, name, link }) {
  if (!isMailConfigured()) {
    // Somente em desenvolvimento: em producao o servico recusa o pedido antes de chegar aqui.
    if (!env.isProduction && !env.isTest) console.log(`\n[e-mail] SMTP nao configurado. Link de redefinicao para ${email}:\n${link}\n`);
    return;
  }
  await getTransport().sendMail({
    from: env.smtp.from,
    to: email,
    subject: 'Redefina sua senha do BaixoTabs',
    text: `Olá, ${name}!\n\nPara criar uma nova senha, acesse o link abaixo. Ele vale por 1 hora:\n\n${link}\n\nSe você não fez este pedido, ignore esta mensagem.`
  });
}
