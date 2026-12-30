/** Reconhece links oficiais do YouTube e do Vimeo. Outros enderecos sao recusados. */
export function parseVideoUrl(input) {
  let url;
  try {
    url = new URL(/^https?:\/\//i.test(input) ? input : `https://${input}`);
  } catch {
    return null;
  }
  const host = url.hostname.toLowerCase().replace(/^(www|m|music)\./, '');
  const parts = url.pathname.split('/').filter(Boolean);
  let provider;
  let externalId;
  if (host === 'youtu.be') {
    provider = 'youtube';
    [externalId] = parts;
  } else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
    provider = 'youtube';
    externalId = url.searchParams.get('v') || (['embed', 'shorts', 'live'].includes(parts[0]) ? parts[1] : '');
  } else if (host === 'vimeo.com' || host === 'player.vimeo.com') {
    provider = 'vimeo';
    externalId = parts.find((part) => /^\d+$/.test(part));
  }
  const valid = provider === 'youtube' ? /^[\w-]{11}$/ : /^\d{5,12}$/;
  return provider && valid.test(externalId || '') ? { provider, externalId } : null;
}
