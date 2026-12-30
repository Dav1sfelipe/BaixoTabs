export class HttpError extends Error {
  constructor(status, code, message, fields) {
    super(message);
    this.status = status;
    this.code = code;
    this.fields = fields;
  }
}

export const badRequest = (message, fields) => new HttpError(400, 'VALIDATION_ERROR', message, fields);
export const unauthorized = (message = 'Entre na sua conta para continuar.') => new HttpError(401, 'UNAUTHORIZED', message);
export const forbidden = (message = 'Você não tem permissão para esta ação.') => new HttpError(403, 'FORBIDDEN', message);
export const notFound = (message = 'Conteúdo não encontrado.') => new HttpError(404, 'NOT_FOUND', message);
export const conflict = (message, fields) => new HttpError(409, 'CONFLICT', message, fields);
