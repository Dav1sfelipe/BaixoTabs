import multer from 'multer';
import { env } from '../config/env.js';
import { badRequest, conflict, HttpError, notFound } from '../utils/httpError.js';

export const notFoundHandler = (req, res, next) => next(notFound('Rota não encontrada.'));

function translate(error) {
  if (error instanceof HttpError) return error;
  if (error instanceof multer.MulterError) {
    return badRequest(error.code === 'LIMIT_FILE_SIZE' ? 'A imagem deve ter no máximo 4 MB.' : 'Envio de arquivo inválido.');
  }
  if (error.type === 'entity.parse.failed') return badRequest('JSON inválido.');
  if (error.type === 'entity.too.large') return new HttpError(413, 'PAYLOAD_TOO_LARGE', 'Conteúdo grande demais.');
  if (error.code === '23505') return conflict('Já existe um registro com esses dados.');
  if (error.code === '23503') return conflict('O registro está relacionado a outro conteúdo ou não existe mais.');
  if (['ECONNREFUSED', '57P01', '57P03'].includes(error.code)) {
    return new HttpError(503, 'DATABASE_UNAVAILABLE', 'Serviço temporariamente indisponível.');
  }
  if (error.status >= 400 && error.status < 500) return new HttpError(error.status, 'BAD_REQUEST', 'Requisição inválida.');
  return null;
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(error, req, res, next) {
  const known = translate(error);
  if (!known || known.status >= 500) console.error(`[erro] ${req.method} ${req.path}`, error);
  const { status, code, message, fields } = known || { status: 500, code: 'INTERNAL_ERROR', message: 'Erro interno. Tente novamente.' };
  res.status(status).json({ error: { code, message, ...(fields && { fields }) }, ...(!known && !env.isProduction && { debug: error.message }) });
}
