/** Leva os erros por campo da API para o react-hook-form; devolve a mensagem geral. */
export function applyServerErrors(error, setError, knownFields) {
  const entries = Object.entries(error.fields || {}).filter(([name]) => knownFields.some((field) => name === field || name.startsWith(`${field}.`)));
  entries.forEach(([name, message], index) => setError(name, { type: 'server', message }, { shouldFocus: index === 0 }));
  return entries.length ? null : error.message;
}
