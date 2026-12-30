import { z } from 'zod';

/* eslint-disable no-control-regex */
const CONTROL = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g;
const TAGS = /<\/?[a-z][^>]*>/gi;

const cleanLine = (value) => value.replace(CONTROL, '').replace(TAGS, '').replace(/\s+/g, ' ').trim();
const cleanText = (value) => value.replace(/\r\n?/g, '\n').replace(CONTROL, '').replace(TAGS, '').trim();

/** Texto de uma linha: sem HTML, caracteres de controle ou espacos repetidos. */
export const line = (max, message = 'Campo obrigatório.') =>
  z.string({ error: message }).max(5000).transform(cleanLine)
    .pipe(z.string().min(1, message).max(max, `Use no máximo ${max} caracteres.`));

export const optionalLine = (max) =>
  z.string().max(5000).nullish().transform((value) => cleanLine(value ?? ''))
    .pipe(z.string().max(max, `Use no máximo ${max} caracteres.`));

export const optionalText = (max) =>
  z.string().max(max * 2).nullish().transform((value) => cleanText(value ?? ''))
    .pipe(z.string().max(max, `Use no máximo ${max} caracteres.`));

/** Preserva espacos e quebras de linha: usado em letras e tablaturas. */
export const preformatted = (max) =>
  z.string().max(max, `Use no máximo ${max} caracteres.`).nullish()
    .transform((value) => (value ?? '').replace(/\r\n?/g, '\n').replace(CONTROL, '').replace(/\t/g, '    ')
      .replace(/[ ]+$/gm, '').replace(/^\n+|\n+$/g, ''));

const emptyToNull = (value) => (value === '' || value === undefined ? null : value);

export const optionalInt = (min, max, label) =>
  z.preprocess(emptyToNull,
    z.coerce.number({ error: `${label} inválido.` }).int(`${label} deve ser um número inteiro.`)
      .min(min, `${label} deve ser no mínimo ${min}.`).max(max, `${label} deve ser no máximo ${max}.`).nullable());

export const optionalId = z.preprocess(emptyToNull, z.coerce.number().int().positive().max(2147483647).nullable());
export const requiredId = (message) =>
  z.preprocess(emptyToNull, z.coerce.number({ error: message }).int(message).positive(message).max(2147483647, message));

/** Somente imagens enviadas pela plataforma ou o material de demonstracao. */
export const imagePath = z.preprocess(emptyToNull,
  z.string().max(300).regex(/^\/(uploads|media)\/(?!.*\.\.)[\w./-]+$/, 'Imagem inválida: use o envio de arquivos.').nullable());

export const idParams = z.object({ id: requiredId('Identificador inválido.') });
export const slugParams = z.object({ slug: z.string().min(1).max(100).regex(/^[a-z0-9-]+$/, 'Endereço inválido.') });

export const pagination = (defaultLimit = 24, maxLimit = 60) => ({
  page: z.coerce.number().int().min(1).max(10000).default(1),
  limit: z.coerce.number().int().min(1).max(maxLimit).default(defaultLimit)
});
