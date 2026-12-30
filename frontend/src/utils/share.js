/** Compartilhamento nativo no celular; copia o link nos demais. Devolve a mensagem de sucesso. */
export async function sharePage(title) {
  const url = window.location.origin + window.location.pathname;
  if (navigator.share && window.matchMedia('(pointer: coarse)').matches) {
    try {
      await navigator.share({ title, url });
      return null;
    } catch (error) {
      if (error.name === 'AbortError') return null;
    }
  }
  await navigator.clipboard.writeText(url);
  return 'Link copiado.';
}
