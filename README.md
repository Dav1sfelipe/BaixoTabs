# BaixoTabs

Plataforma web de cifras, tablaturas, letras e vídeos para contrabaixo elétrico.

- **Site público:** início, músicas, busca, página da música (tablatura, vídeo, informações e transposição), artistas, gêneros, favoritos e conta.
- **Painel administrativo:** indicadores, músicas com editor de tablatura, artistas, álbuns, gêneros, usuários e estatísticas.
- **API REST:** todas as regras ficam no backend, prontas para um futuro aplicativo. Veja [docs/API.md](docs/API.md).

## Tecnologias

| Camada | Ferramentas |
|---|---|
| Frontend | React 18, Vite 6, JavaScript, Tailwind CSS 3, React Router 7, Axios, React Hook Form, Lucide React |
| Backend | Node.js, Express 4, Zod (validação), JWT, bcrypt, Multer, Helmet, Nodemailer |
| Banco | PostgreSQL, com migrations em SQL |

## Requisitos

- Node.js 20 ou mais recente
- PostgreSQL 15 ou mais recente instalado (as extensões `pg_trgm` e `unaccent` já acompanham o instalador)

## Instalação

Rode os comandos na pasta do projeto.

**1. Dependências**

```powershell
npm install
```

**2. Variáveis de ambiente**

```powershell
Copy-Item .env.example .env
```

Gere uma chave e cole em `JWT_SECRET` no `.env`:

```powershell
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Preencha também `ADMIN_NAME`, `ADMIN_EMAIL` e `ADMIN_PASSWORD` para criar o primeiro administrador.
O `.env` está no `.gitignore` e não deve ser publicado.

**3. Banco, migrations e conteúdo de demonstração**

```powershell
npm run setup
```

**4. Executar**

```powershell
npm run dev
```

Site: <http://localhost:5173> · API: <http://localhost:3333/api/v1>

Para parar, use `Ctrl+C`. O banco local continua ligado; desligue com `npm run db:stop`.
**Depois de reiniciar o computador**, ligue o banco antes: `npm run db:start`.

## Configuração do PostgreSQL

### Opção A: banco local do projeto (padrão)

`npm run db:start` usa os programas do PostgreSQL já instalado para criar um servidor separado, com os dados na
pasta `.pgdata` e na porta 5544. Ele não altera o PostgreSQL principal da máquina.

O usuário e a senha são os de `DATABASE_URL`, definidos na **primeira** execução. Se o PostgreSQL não for
encontrado, informe a pasta `bin` dele na variável `PG_BIN`.

### Opção B: seu próprio servidor

Como administrador do PostgreSQL:

```sql
CREATE ROLE baixotabs LOGIN PASSWORD 'uma-senha-forte';
CREATE DATABASE baixotabs OWNER baixotabs;
CREATE DATABASE baixotabs_test OWNER baixotabs; -- somente para os testes
```

Ajuste `DATABASE_URL` (e `TEST_DATABASE_URL`) no `.env` e rode `npm run migrate` e `npm run seed`, sem `npm run setup`.

### Migrations

```powershell
npm run migrate
```

Os arquivos ficam em `backend/migrations` e são aplicados em ordem, uma única vez. Para mudar o banco, crie um
novo arquivo numerado (`003_...sql`); não edite os já aplicados.

`npm run seed` é opcional e carrega somente a demonstração. Pode ser repetido sem duplicar conteúdo.
Não o execute em um site real, a menos que queira os artistas fictícios nele.

## Variáveis de ambiente

| Variável | Uso |
|---|---|
| `NODE_ENV` | `development` ou `production` |
| `PORT` | Porta da API (3333) |
| `DATABASE_URL` | Conexão com o PostgreSQL |
| `TEST_DATABASE_URL` | Banco dos testes; é **apagado** a cada execução e precisa terminar em `_test` |
| `DATABASE_SSL` | `true` se o provedor exigir SSL |
| `JWT_SECRET`, `JWT_EXPIRES_IN_DAYS` | Assinatura e duração do acesso |
| `CORS_ORIGINS` | Sites autorizados a chamar a API, separados por vírgula |
| `APP_URL` | Endereço público, usado nos e-mails e no sitemap |
| `TRUST_PROXY` | Quantidade de proxies na frente da API |
| `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Primeiro administrador |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM` | Envio de e-mails |
| `DEV_API_URL` | Destino do proxy do Vite em desenvolvimento |
| `VITE_API_URL` | URL da API quando ela fica em outro domínio; vazia no mesmo domínio |
| `PG_BIN`, `UPLOADS_DIR` | Opcionais: programas do PostgreSQL e pasta das imagens enviadas |

Tudo que começa com `VITE_` fica visível no navegador. Nunca coloque segredos nessas variáveis.

## Executar separadamente

Backend:

```powershell
npm run dev:api
```

Frontend, em outro terminal:

```powershell
npm run dev:web
```

## Painel administrativo

**Criar o primeiro administrador:** `npm run seed` já o cria quando as variáveis `ADMIN_*` estão preenchidas.
Sem a demonstração, use:

```powershell
npm run create-admin
```

O comando lê as variáveis `ADMIN_*` e pergunta o que faltar. Se o e-mail já tiver conta, ela vira administradora
e a senha atual é mantida.

**Acessar:** entre em <http://localhost:5173/entrar> com essa conta e abra <http://localhost:5173/admin>.
Outros administradores podem ser promovidos em **Usuários**.

### Cadastrar uma música

1. Cadastre o artista e, se houver, o álbum.
2. Em **Músicas > Nova música**, preencha os dados e adicione os trechos.
3. Na tablatura, escreva uma linha por corda, todas com o mesmo comprimento. O editor aponta desalinhamentos e mostra a prévia.
4. Na letra, coloque a cifra entre colchetes antes da sílaba: `[Em]Texto [G]da letra`.
5. Separe por uma linha em branco as estrofes e os blocos de tablatura: a primeira estrofe acompanha o primeiro bloco, e assim por diante.
6. Para sincronizar com o vídeo, informe o início de cada trecho. Sem tempos cadastrados, nada é destacado.
7. Declare a origem do conteúdo. Sem ela, a música só pode ser salva como rascunho.

## Recuperação de senha

O envio exige um servidor SMTP (variáveis `SMTP_*`). Sem ele:

- em desenvolvimento, o link aparece no terminal da API;
- em produção, a pessoa é avisada de que o recurso está indisponível.

## Testes

```powershell
npm test
```

São testes da API e das regras musicais, executados no banco de `TEST_DATABASE_URL`.

## Build de produção

```powershell
npm run build
```

O resultado vai para `frontend/dist`. No servidor, com `NODE_ENV=production`, `APP_URL` e `CORS_ORIGINS` com o
endereço real no `.env`:

```powershell
npm run migrate
```

```powershell
npm start
```

O Express entrega o site e a API na mesma porta. Antes de publicar:

- use HTTPS, com um proxy reverso, e ajuste `TRUST_PROXY` (normalmente `1`);
- use uma chave `JWT_SECRET` e uma senha de administrador novas;
- guarde `backend/uploads` em disco permanente e faça backup dele e do banco;
- atualize `frontend/public/robots.txt` se quiser apontar para o sitemap (`/sitemap.xml`).

Para hospedar o frontend em outro domínio, defina `VITE_API_URL` **antes** do build e inclua o domínio em `CORS_ORIGINS`.

## Estrutura

```text
backend/
  migrations/   estrutura do banco
  scripts/      banco local, migrations, demonstração, administrador e testes
  src/          routes > validators > controllers > services > repositories
  tests/
frontend/
  src/          components, contexts, hooks, layouts, pages, routes, services, styles, utils
docs/API.md     documentação da API
```

## Direitos autorais

Artistas, músicas, letras, tablaturas e ilustrações da demonstração são fictícios e foram criados para este projeto.
Os vídeos de demonstração são de *Big Buck Bunny* (© Blender Foundation, CC BY 3.0): servem para testar o
player e não têm relação com as músicas.

Publique somente conteúdo próprio, em domínio público, licenciado ou autorizado.
