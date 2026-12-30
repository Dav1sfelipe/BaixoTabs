import { badRequest } from '../utils/httpError.js';

/** Valida e substitui params, query e body pelos dados ja normalizados. */
export const validate = (schemas) => (req, res, next) => {
  const fields = {};
  req.valid = {};
  for (const [source, schema] of Object.entries(schemas)) {
    const result = schema.safeParse(req[source] ?? {});
    if (result.success) req.valid[source] = result.data;
    else for (const issue of result.error.issues) fields[issue.path.join('.') || '_'] ??= issue.message;
  }
  const messages = Object.values(fields);
  if (!messages.length) return next();
  return next(badRequest(messages.length === 1 ? messages[0] : 'Confira os campos destacados.', fields));
};
