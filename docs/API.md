# API do BaixoTabs

Base: `http://localhost:3333/api/v1`. Entrada e saída em JSON (UTF-8), exceto o envio de imagens.

## Convenções

**Sucesso:** `{ "data": ... }`. Listas paginadas incluem `"meta": { "total", "page", "limit", "pages" }`.
Respostas `204` não têm corpo.

**Erro:**

```json
{ "error": { "code": "VALIDATION_ERROR", "message": "Texto para a pessoa", "fields": { "email": "Informe um e-mail válido." } } }
```

`fields` só aparece quando há campos a corrigir; campos internos usam ponto (`sections.0.tab`).

| Status | `code` |
|---|---|
| 400 | `VALIDATION_ERROR`, `BAD_REQUEST` |
| 401 | `UNAUTHORIZED` |
| 403 | `FORBIDDEN`, `ACCOUNT_DISABLED` |
| 404 | `NOT_FOUND` |
| 409 | `CONFLICT` |
| 413 | `PAYLOAD_TOO_LARGE` |
| 429 | `TOO_MANY_REQUESTS` |
| 500 | `INTERNAL_ERROR` |
| 503 | `DATABASE_UNAVAILABLE`, `MAIL_NOT_CONFIGURED` |

**Autenticação:** envie `Authorization: Bearer <token>`. Não há cookies, então o mesmo fluxo serve para aplicativos.
O token está ligado a uma sessão no banco: sair, trocar a senha ou desativar a conta o invalida.

**Limites por IP:** 1500 requisições a cada 15 min; 10 tentativas de login com erro a cada 15 min; 15 pedidos por hora de
cadastro e recuperação de senha.

**Imagens:** `coverUrl` e `imageUrl` são caminhos relativos ao servidor da API (`/uploads/...` ou `/media/...`).

**Paginação:** `page` (a partir de 1) e `limit` (até 60 nas rotas públicas e 200 no painel).

## Conta

| Método e rota | Corpo | Resposta |
|---|---|---|
| `POST /auth/register` | `name`, `email`, `password` | `201` `{ token, expiresAt, user }` |
| `POST /auth/login` | `email`, `password` | `{ token, expiresAt, user }` |
| `POST /auth/logout` 🔒 | | `204` |
| `POST /auth/forgot-password` | `email` | mensagem neutra, exista ou não a conta |
| `POST /auth/reset-password` | `token`, `password` | `204`; encerra as sessões abertas |
| `GET /auth/me` 🔒 | | usuário |
| `PATCH /auth/me` 🔒 | `name` | usuário |
| `PUT /auth/me/password` 🔒 | `currentPassword`, `password` | `204` |

🔒 exige autenticação. Senha: mínimo de 8 caracteres, com letras e números.
`user`: `id`, `name`, `email`, `role` (`admin` ou `user`), `isActive`, `createdAt`.

## Catálogo (público)

| Rota | Parâmetros |
|---|---|
| `GET /songs` | `page`, `limit`, `sort` (`popular`, `recent`, `alpha`), `genre` (slug), `artist` (slug), `album` (id), `difficulty` (`iniciante`, `intermediario`, `avancado`), `q` |
| `GET /songs/:slug` | `semitones` de -5 a 6 |
| `POST /songs/:slug/views` | registra a visita: `{ "counted": true }`; a mesma pessoa conta uma vez a cada 30 min |
| `GET /artists` | `page`, `limit`, `sort` (`popular`, `alpha`), `genre`, `q` |
| `GET /artists/:slug` | artista com `albums`; as músicas vêm de `GET /songs?artist=slug` |
| `GET /genres` | |
| `GET /search` | `q` (obrigatório), `type` (`all`, `songs`, `artists`, `albums`), `page`, `limit` |
| `GET /health` | |

A busca ignora acentos e maiúsculas e procura em título, artista, álbum e gênero. Responde
`data: { songs, artists, albums }`, com as quantidades em `meta.counts`.

### Música completa

```json
{
  "id": 36, "title": "Farol Aceso", "slug": "farol-aceso", "coverUrl": "/media/demo/capa-farol.svg",
  "releaseYear": 2023, "difficulty": "iniciante", "tuning": "E A D G", "key": "Em", "bpm": 116,
  "artist": { "id": 12, "name": "Cais Elétrico", "slug": "cais-eletrico" },
  "album": { "id": 14, "title": "Farol" },
  "genre": { "id": 1, "name": "Rock", "slug": "rock" },
  "hasTab": true, "hasLyrics": true, "hasVideo": true, "views": 0,
  "video": { "provider": "youtube", "externalId": "...", "title": "...", "isSynced": true, "embedUrl": "...", "watchUrl": "..." },
  "sections": [
    { "id": 1, "type": "verso", "label": "", "position": 0, "startMs": 0, "endMs": 8276,
      "lyrics": "[Em]Texto [G]da letra", "tab": "G|----|\nD|----|\nA|----|\nE|0--3|" }
  ],
  "transposition": { "semitones": 0, "key": "Em", "options": [{ "semitones": 2, "key": "F#m" }] }
}
```

- `tab` e `lyrics` preservam espaços: exiba a tablatura com fonte monoespaçada.
- Cifras ficam entre colchetes, na posição em que são tocadas.
- Blocos são separados por linha em branco; a estrofe *n* corresponde ao bloco *n* da tablatura.
- `startMs` e `endMs` são `null` quando não há tempo cadastrado: não simule sincronização nesse caso.
- `type`: `introducao`, `verso`, `pre-refrao`, `refrao`, `ponte`, `solo`, `final`.

## Favoritos 🔒

| Rota | Resposta |
|---|---|
| `GET /favorites` | músicas salvas |
| `PUT /favorites/:id` | `204`; `id` da música, pode ser repetido |
| `DELETE /favorites/:id` | `204` |

## Administração 🔒 (papel `admin`)

| Rota | Descrição |
|---|---|
| `GET /admin/stats?days=7\|30\|90` | `totals`, `dailyViews`, `userGrowth`, `topSongs`, `latestSongs` |
| `POST /admin/uploads` | `multipart/form-data`, campo `image` (PNG, JPG ou WebP até 4 MB); devolve `{ url }` |
| `POST /admin/tablatures/preview` | `tuning`, `tab`; devolve `{ valid, errors, content }` |
| `GET /admin/songs` | `page`, `limit`, `q`, `status`, `artistId` |
| `GET`, `PUT`, `DELETE /admin/songs/:id` · `POST /admin/songs` | música |
| `GET`, `POST /admin/artists` · `PUT`, `DELETE /admin/artists/:id` | `name`, `bio`, `imageUrl`, `genreId` |
| `POST /admin/artists/:id/songs` | `songId`: associa a música ao artista |
| `GET`, `POST /admin/albums` · `PUT`, `DELETE /admin/albums/:id` | `title`, `artistId`, `releaseYear`, `coverUrl` |
| `POST /admin/genres` · `PUT`, `DELETE /admin/genres/:id` | `name` |
| `GET /admin/users` | `page`, `limit`, `q` |
| `PATCH /admin/users/:id` | `role` e/ou `isActive`; ninguém altera o próprio acesso |

Um artista com músicas não pode ser excluído (`409`).

### Corpo de uma música

```json
{
  "title": "Nome", "artistId": 1, "albumId": null, "genreId": 1, "coverUrl": null, "releaseYear": 2026,
  "tuning": "E A D G", "key": "Em", "bpm": 100, "difficulty": "iniciante",
  "status": "published", "contentOrigin": "original", "rightsNote": "",
  "video": { "url": "https://youtu.be/...", "title": "", "isSynced": true },
  "sections": [{ "type": "verso", "label": "", "startMs": 0, "endMs": 4000, "lyrics": "[Em]Texto", "tab": "G|----|\nD|----|\nA|----|\nE|0--3|" }]
}
```

- `PUT` substitui a música inteira, inclusive os trechos.
- `tuning` vai da corda grave para a aguda, com 4 a 6 notas; a tablatura é escrita da aguda para a grave.
- `contentOrigin` (`original`, `licensed`, `authorized`, `public_domain`) é obrigatório para publicar. `status`: `draft` ou `published`.
- `video` aceita links do YouTube e do Vimeo, ou `null`.
