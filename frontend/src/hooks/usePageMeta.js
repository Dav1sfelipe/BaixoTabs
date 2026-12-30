import { useEffect } from 'react';

const SITE = 'BaixoTabs';
const DEFAULT_DESCRIPTION = 'Encontre tablaturas, cifras, letras e vídeos para tocar no contrabaixo.';

function setTag(selector, create, attribute, value) {
  let tag = document.head.querySelector(selector);
  if (!tag) tag = document.head.appendChild(create());
  tag.setAttribute(attribute, value);
}
const meta = (key, name, content) =>
  setTag(`meta[${key}="${name}"]`, () => {
    const tag = document.createElement('meta');
    tag.setAttribute(key, name);
    return tag;
  }, 'content', content);

/** Titulo, descricao, Open Graph e endereco canonico de cada pagina. */
export function usePageMeta(title, description = DEFAULT_DESCRIPTION, { noindex = false } = {}) {
  useEffect(() => {
    const fullTitle = title ? `${title} | ${SITE}` : `${SITE}: cifras e tablaturas para contrabaixo`;
    document.title = fullTitle;
    meta('name', 'description', description);
    meta('property', 'og:title', fullTitle);
    meta('property', 'og:description', description);
    meta('name', 'robots', noindex ? 'noindex' : 'index, follow');
    setTag('link[rel="canonical"]', () => Object.assign(document.createElement('link'), { rel: 'canonical' }), 'href', window.location.origin + window.location.pathname);
  }, [title, description, noindex]);
}
