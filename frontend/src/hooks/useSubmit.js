import { useState } from 'react';
import { applyServerErrors } from '../utils/serverErrors.js';

/** Envio de formulario: erros por campo vao para os campos, o restante para "message". */
export function useSubmit(form, action) {
  const [message, setMessage] = useState(null);
  const onSubmit = form.handleSubmit(async (values) => {
    setMessage(null);
    try {
      await action(values);
    } catch (error) {
      setMessage(applyServerErrors(error, form.setError, Object.keys(form.getValues())));
    }
  });
  return { onSubmit, message, busy: form.formState.isSubmitting, errors: form.formState.errors };
}
