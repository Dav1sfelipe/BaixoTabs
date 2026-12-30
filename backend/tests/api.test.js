import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { createApp } from '../src/app.js';
import { pool, query } from '../src/config/database.js';
import { runMigrations } from '../src/config/migrator.js';
import { requestPasswordReset } from '../src/services/authService.js';
import { ensureAdmin } from '../scripts/create-admin.js';

let server;
let base;
let admin;
let user;
const ids = {};
const TAB = 'G|----|\nD|----|\nA|-0-2|\nE|3---|';

async function api(method, path, { token, body, form, headers = {} } = {}) {
  const response = await fetch(base + path, {
    method,
    headers: { ...(token && { authorization: `Bearer ${token}` }), ...(body && { 'content-type': 'application/json' }), ...headers },
    body: form || (body && JSON.stringify(body))
  });
  const text = await response.text();
  return { status: response.status, headers: response.headers, ...(text && response.headers.get('content-type')?.includes('json') ? JSON.parse(text) : { text }) };
}

const song = (extra = {}) => ({
  title: 'Canção de Teste', artistId: ids.artist, albumId: ids.album, genreId: ids.genre, tuning: 'E A D G', key: 'Em', bpm: 100,
  difficulty: 'iniciante', status: 'published', contentOrigin: 'original',
  sections: [{ type: 'verso', lyrics: '[Em]Olá  mundo', tab: TAB, startMs: 0, endMs: 4000 }, { type: 'refrao', tab: TAB, startMs: 4000 }],
  video: { url: 'https://youtu.be/aqz-KE-bpKQ', isSynced: true },
  ...extra
});

before(async () => {
  await runMigrations({ log: () => {} });
  server = createApp().listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  base = `http://127.0.0.1:${server.address().port}/api/v1`;
  await ensureAdmin({ name: 'Admin', email: 'admin@teste.test', password: 'Senha1234' });
  admin = (await api('POST', '/auth/login', { body: { email: 'ADMIN@teste.test', password: 'Senha1234' } })).data.token;
});
after(async () => {
  server.close();
  server.closeAllConnections();
  await pool.end();
});

test('cadastro valida dados, normaliza e nunca devolve a senha', async () => {
  const invalid = await api('POST', '/auth/register', { body: { name: 'A', email: 'x', password: '123' } });
  assert.equal(invalid.status, 400);
  assert.deepEqual(Object.keys(invalid.error.fields).sort(), ['email', 'name', 'password']);
  const created = await api('POST', '/auth/register', { body: { name: ' Bia <script>x</script> ', email: 'Bia@Teste.test', password: 'Senha1234', role: 'admin' } });
  assert.equal(created.status, 201);
  assert.equal(created.data.user.role, 'user');
  assert.equal(created.data.user.email, 'bia@teste.test');
  assert.equal(created.data.user.name, 'Bia x');
  assert.ok(!JSON.stringify(created).includes('assword'));
  user = created.data.token;
  assert.equal((await api('POST', '/auth/register', { body: { name: 'Bia', email: 'bia@teste.test', password: 'Senha1234' } })).status, 409);
  const { rows } = await query(`SELECT password_hash FROM users WHERE email = 'bia@teste.test'`);
  assert.match(rows[0].password_hash, /^\$2b\$/);
});

test('login recusa senha errada e conta inexistente com a mesma mensagem', async () => {
  const wrong = await api('POST', '/auth/login', { body: { email: 'bia@teste.test', password: 'errada' } });
  const missing = await api('POST', '/auth/login', { body: { email: 'nao@teste.test', password: 'errada' } });
  assert.equal(wrong.status, 401);
  assert.deepEqual(wrong.error, missing.error);
});

test('rotas administrativas sao fechadas para visitantes, usuarios e tokens falsos', async () => {
  const routes = [['GET', '/admin/stats'], ['GET', '/admin/songs'], ['POST', '/admin/songs'], ['DELETE', '/admin/songs/1'], ['POST', '/admin/uploads'],
    ['POST', '/admin/artists'], ['POST', '/admin/albums'], ['POST', '/admin/genres'], ['GET', '/admin/users'], ['PATCH', '/admin/users/1']];
  for (const [method, path] of routes) {
    assert.equal((await api(method, path)).status, 401, `${method} ${path}`);
    assert.equal((await api(method, path, { token: user })).status, 403, `${method} ${path}`);
  }
  const unsigned = `${Buffer.from('{"alg":"none"}').toString('base64url')}.${admin.split('.')[1]}.`;
  assert.equal((await api('GET', '/admin/stats', { token: unsigned })).status, 401);
});

test('admin cria genero, artista, album e musica completa', async () => {
  const genre = await api('POST', '/admin/genres', { token: admin, body: { name: 'Choro' } });
  assert.equal(genre.status, 201);
  ids.genre = genre.data.id;
  assert.equal((await api('POST', '/admin/genres', { token: admin, body: { name: 'chôro' } })).status, 409);
  const artist = await api('POST', '/admin/artists', { token: admin, body: { name: 'Zé Ângelo', bio: 'Bio', genreId: ids.genre } });
  assert.equal(artist.data.slug, 'ze-angelo');
  ids.artist = artist.data.id;
  ids.otherArtist = (await api('POST', '/admin/artists', { token: admin, body: { name: 'Outro' } })).data.id;
  ids.album = (await api('POST', '/admin/albums', { token: admin, body: { title: 'Disco 100%', artistId: ids.artist, releaseYear: 2020 } })).data.id;
  const created = await api('POST', '/admin/songs', { token: admin, body: song() });
  assert.equal(created.status, 201, JSON.stringify(created.error));
  ids.song = created.data.id;
  assert.equal(created.data.sections.length, 2);
  assert.equal(created.data.sections[0].lyrics, '[Em]Olá  mundo');
  assert.equal(created.data.sections[0].tab, TAB);
});

test('musica invalida e recusada com o campo indicado', async () => {
  const expectField = async (body, field) => {
    const response = await api('POST', '/admin/songs', { token: admin, body });
    assert.equal(response.status, 400);
    assert.ok(response.error.fields?.[field], `${field}: ${JSON.stringify(response.error)}`);
  };
  await expectField(song({ contentOrigin: null }), 'contentOrigin');
  await expectField(song({ artistId: ids.otherArtist }), 'albumId');
  await expectField(song({ tuning: 'E H' }), 'tuning');
  await expectField(song({ video: { url: 'https://evil.com/x' } }), 'video.url');
  await expectField(song({ coverUrl: 'https://evil.com/x.png' }), 'coverUrl');
  await expectField(song({ sections: [{ type: 'verso', tab: 'G|--|\nD|-|\nA|--|\nE|--|' }], video: null }), 'sections.0.tab');
  await expectField(song({ sections: [{ type: 'verso', startMs: 5 }, { type: 'final', startMs: 2 }] }), 'sections.1.startMs');
});

test('pagina da musica, transposicao e parametros invalidos', async () => {
  const { data } = await api('GET', '/songs/cancao-de-teste');
  assert.equal(data.artist.name, 'Zé Ângelo');
  assert.equal(data.video.embedUrl, 'https://www.youtube-nocookie.com/embed/aqz-KE-bpKQ');
  assert.ok(data.hasTab && data.hasLyrics && data.hasVideo);
  const up = await api('GET', '/songs/cancao-de-teste?semitones=2');
  assert.equal(up.data.transposition.key, 'F#m');
  assert.match(up.data.sections[0].lyrics, /^\[F#m\]/);
  assert.match(up.data.sections[0].tab, /A\|-2-4\|/);
  assert.equal((await api('GET', '/songs/cancao-de-teste?semitones=99')).status, 400);
  assert.equal((await api('GET', '/songs/nao-existe')).status, 404);
});

test('lista de musicas filtra por album', async () => {
  const inAlbum = await api('GET', `/songs?album=${ids.album}`);
  assert.deepEqual(inAlbum.data.map((item) => item.id), [ids.song]);
  const empty = (await api('POST', '/admin/albums', { token: admin, body: { title: 'Vazio', artistId: ids.otherArtist } })).data.id;
  assert.equal((await api('GET', `/songs?album=${empty}`)).meta.total, 0);
  assert.equal((await api('GET', '/songs?album=abc')).status, 400);
});

test('busca por titulo, artista, album e genero, sem acentos', async () => {
  for (const q of ['cancao', 'ANGELO', 'disco', 'choro', 'teste ange']) {
    const { data, meta } = await api('GET', `/search?q=${encodeURIComponent(q)}`);
    assert.equal(data.songs[0]?.id, ids.song, q);
    assert.ok(meta.total >= 1);
  }
  assert.equal((await api('GET', '/search?q=ze&type=artists')).data.artists.length, 1);
  assert.equal((await api('GET', '/search?q=disco&type=albums')).data.albums.length, 1);
  assert.equal((await api('GET', '/search?q=%25%25')).meta.total, 0, 'curingas sao tratados como texto');
  assert.equal((await api('GET', '/search?q=100%25&type=albums')).meta.total, 1);
  assert.equal((await api('GET', `/search?q=${encodeURIComponent("' OR 1=1 --")}`)).meta.total, 0);
  assert.equal((await api('GET', '/search?q=')).status, 400);
});

test('favoritos sao por usuario, persistidos e idempotentes', async () => {
  assert.equal((await api('PUT', `/favorites/${ids.song}`)).status, 401);
  assert.equal((await api('PUT', `/favorites/${ids.song}`, { token: user })).status, 204);
  assert.equal((await api('PUT', `/favorites/${ids.song}`, { token: user })).status, 204);
  assert.equal((await api('GET', '/favorites', { token: user })).data.length, 1);
  assert.equal((await api('GET', '/favorites', { token: admin })).data.length, 0);
  assert.equal((await api('PUT', '/favorites/99999', { token: user })).status, 404);
  assert.equal((await api('DELETE', `/favorites/${ids.song}`, { token: user })).status, 204);
  assert.equal((await api('GET', '/favorites', { token: user })).data.length, 0);
});

test('visualizacoes contam uma vez por visitante e aparecem nas estatisticas', async () => {
  const view = (agent) => api('POST', '/songs/cancao-de-teste/views', { headers: { 'user-agent': agent } });
  assert.equal((await view('A')).data.counted, true);
  assert.equal((await view('A')).data.counted, false);
  assert.equal((await view('B')).data.counted, true);
  const { data } = await api('GET', '/admin/stats?days=7', { token: admin });
  assert.equal(data.totals.views, 2);
  assert.equal(data.dailyViews.length, 7);
  assert.equal(data.dailyViews.at(-1).value, 2);
  assert.equal(data.userGrowth.at(-1).value, 2);
  assert.equal(data.topSongs[0].views, 2);
});

test('editar substitui o conteudo e rascunhos ficam invisiveis ao publico', async () => {
  const updated = await api('PUT', `/admin/songs/${ids.song}`, { token: admin, body: song({ title: 'Novo Nome', status: 'draft', video: null, sections: [{ type: 'solo', tab: TAB }] }) });
  assert.equal(updated.status, 200);
  assert.equal(updated.data.sections.length, 1);
  assert.equal(updated.data.video, null);
  assert.equal(updated.data.slug, 'cancao-de-teste', 'o endereco nao muda');
  assert.equal((await api('GET', '/songs/cancao-de-teste')).status, 404);
  assert.equal((await api('GET', '/songs')).meta.total, 0);
  assert.equal((await api('PUT', `/favorites/${ids.song}`, { token: user })).status, 404);
  assert.equal((await api('GET', '/admin/songs', { token: admin })).meta.total, 1);
});

test('artista com musicas nao e excluido; associar move a musica e solta o album', async () => {
  assert.equal((await api('DELETE', `/admin/artists/${ids.artist}`, { token: admin })).status, 409);
  assert.equal((await api('POST', `/admin/artists/${ids.otherArtist}/songs`, { token: admin, body: { songId: ids.song } })).status, 204);
  const moved = await api('GET', `/admin/songs/${ids.song}`, { token: admin });
  assert.equal(moved.data.artist.id, ids.otherArtist);
  assert.equal(moved.data.album, null);
  assert.equal((await api('DELETE', `/admin/artists/${ids.artist}`, { token: admin })).status, 204);
  assert.equal((await api('DELETE', `/admin/genres/${ids.genre}`, { token: admin })).status, 204);
  assert.equal((await api('GET', `/admin/songs/${ids.song}`, { token: admin })).data.genre, null);
  assert.equal((await api('DELETE', `/admin/songs/${ids.song}`, { token: admin })).status, 204);
  const { rows } = await query('SELECT (SELECT count(*) FROM song_sections) + (SELECT count(*) FROM tablatures) + (SELECT count(*) FROM lyrics) AS total');
  assert.equal(rows[0].total, 0, 'sem registros orfaos');
});

test('upload aceita imagem real e recusa arquivo disfarcado', async () => {
  const send = (bytes, name) => {
    const form = new FormData();
    form.append('image', new Blob([bytes], { type: 'image/png' }), name);
    return api('POST', '/admin/uploads', { token: admin, form });
  };
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');
  const sent = await send(png, '../../x.png');
  assert.equal(sent.status, 201);
  assert.match(sent.data.url, /^\/uploads\/[\w-]{36}\.png$/);
  assert.equal((await fetch(base.replace('/api/v1', '') + sent.data.url)).status, 200);
  assert.equal((await send('<script>alert(1)</script>', 'x.png')).status, 400);
  assert.equal((await send(Buffer.concat([png, Buffer.alloc(5 * 1024 * 1024)]), 'x.png')).status, 400);
});

test('permissoes: promover, proteger o proprio acesso e desativar', async () => {
  const { data: users } = await api('GET', '/admin/users', { token: admin });
  const bia = users.find((item) => item.email === 'bia@teste.test');
  const self = users.find((item) => item.role === 'admin');
  assert.equal((await api('PATCH', `/admin/users/${self.id}`, { token: admin, body: { role: 'user' } })).status, 409);
  assert.equal((await api('PATCH', `/admin/users/${bia.id}`, { token: admin, body: { role: 'admin' } })).data.role, 'admin');
  assert.equal((await api('GET', '/admin/stats', { token: user })).status, 200, 'a permissao vale na hora');
  assert.equal((await api('PATCH', `/admin/users/${bia.id}`, { token: admin, body: { role: 'user', isActive: false } })).data.isActive, false);
  assert.equal((await api('GET', '/auth/me', { token: user })).status, 401, 'a sessao cai ao desativar');
  assert.equal((await api('POST', '/auth/login', { body: { email: 'bia@teste.test', password: 'Senha1234' } })).status, 403);
  await api('PATCH', `/admin/users/${bia.id}`, { token: admin, body: { isActive: true } });
});

test('recuperacao de senha: resposta neutra, uso unico e sessoes encerradas', async () => {
  const known = await api('POST', '/auth/forgot-password', { body: { email: 'bia@teste.test' } });
  const unknown = await api('POST', '/auth/forgot-password', { body: { email: 'ninguem@teste.test' } });
  assert.deepEqual(known.data, unknown.data);
  const session = (await api('POST', '/auth/login', { body: { email: 'bia@teste.test', password: 'Senha1234' } })).data.token;
  const token = await requestPasswordReset({ email: 'bia@teste.test' });
  assert.equal((await api('POST', '/auth/reset-password', { body: { token, password: 'NovaSenha99' } })).status, 204);
  assert.equal((await api('POST', '/auth/reset-password', { body: { token, password: 'NovaSenha99' } })).status, 400);
  assert.equal((await api('GET', '/auth/me', { token: session })).status, 401);
  assert.equal((await api('POST', '/auth/login', { body: { email: 'bia@teste.test', password: 'NovaSenha99' } })).status, 200);
});

test('perfil, troca de senha e saida', async () => {
  const token = (await api('POST', '/auth/login', { body: { email: 'bia@teste.test', password: 'NovaSenha99' } })).data.token;
  assert.equal((await api('PATCH', '/auth/me', { token, body: { name: 'Beatriz' } })).data.name, 'Beatriz');
  assert.equal((await api('PUT', '/auth/me/password', { token, body: { currentPassword: 'x', password: 'Outra1234' } })).status, 400);
  assert.equal((await api('PUT', '/auth/me/password', { token, body: { currentPassword: 'NovaSenha99', password: 'Outra1234' } })).status, 204);
  assert.equal((await api('POST', '/auth/logout', { token })).status, 204);
  assert.equal((await api('GET', '/auth/me', { token })).status, 401);
});

test('erros de protocolo e sitemap', async () => {
  assert.equal((await api('GET', '/nada')).status, 404);
  const broken = await fetch(`${base}/auth/login`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{' });
  assert.equal(broken.status, 400);
  const sitemap = await fetch(base.replace('/api/v1', '/sitemap.xml'));
  assert.match(await sitemap.text(), /<urlset/);
});
