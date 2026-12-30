CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE EXTENSION IF NOT EXISTS unaccent;

-- unaccent() e apenas STABLE; a versao com dicionario explicito pode ser usada em indices.
CREATE FUNCTION search_text(value TEXT) RETURNS TEXT
  LANGUAGE sql IMMUTABLE PARALLEL SAFE STRICT
  AS $$ SELECT lower(public.unaccent('public.unaccent'::regdictionary, value)) $$;

CREATE FUNCTION set_updated_at() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END $$;

-- ---------- Usuarios e permissoes ----------
CREATE TABLE roles (
  id   SMALLINT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE
);
INSERT INTO roles (id, name) VALUES (1, 'admin'), (2, 'user');

CREATE TABLE users (
  id            INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name          TEXT NOT NULL CHECK (char_length(name) BETWEEN 2 AND 80),
  email         TEXT NOT NULL CHECK (email = lower(email)),
  password_hash TEXT NOT NULL,
  role_id       SMALLINT NOT NULL DEFAULT 2 REFERENCES roles (id),
  is_active     BOOLEAN NOT NULL DEFAULT TRUE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (email)
);
CREATE INDEX users_created_at_idx ON users (created_at);

-- Cada JWT aponta para uma sessao, o que permite encerrar o acesso no servidor.
CREATE TABLE sessions (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at TIMESTAMPTZ NOT NULL
);
CREATE INDEX sessions_user_idx ON sessions (user_id);

CREATE TABLE password_resets (
  token_hash TEXT PRIMARY KEY,
  user_id    INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  expires_at TIMESTAMPTZ NOT NULL,
  used_at    TIMESTAMPTZ
);
CREATE INDEX password_resets_user_idx ON password_resets (user_id);

-- ---------- Catalogo ----------
CREATE TABLE genres (
  id         INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name       TEXT NOT NULL,
  slug       TEXT NOT NULL UNIQUE,
  position   INTEGER NOT NULL DEFAULT 0
);
CREATE UNIQUE INDEX genres_name_idx ON genres (search_text(name));

CREATE TABLE artists (
  id         INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name       TEXT NOT NULL,
  slug       TEXT NOT NULL UNIQUE,
  bio        TEXT NOT NULL DEFAULT '',
  image_url  TEXT,
  genre_id   INTEGER REFERENCES genres (id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX artists_genre_idx ON artists (genre_id);
CREATE INDEX artists_search_idx ON artists USING gin (search_text(name) gin_trgm_ops);

CREATE TABLE albums (
  id           INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  artist_id    INTEGER NOT NULL REFERENCES artists (id) ON DELETE CASCADE,
  title        TEXT NOT NULL,
  release_year SMALLINT CHECK (release_year BETWEEN 1900 AND 2100),
  cover_url    TEXT,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (id, artist_id)
);
CREATE INDEX albums_artist_idx ON albums (artist_id);
CREATE INDEX albums_search_idx ON albums USING gin (search_text(title) gin_trgm_ops);

CREATE TABLE songs (
  id             INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title          TEXT NOT NULL,
  slug           TEXT NOT NULL UNIQUE,
  artist_id      INTEGER NOT NULL REFERENCES artists (id) ON DELETE RESTRICT,
  album_id       INTEGER,
  genre_id       INTEGER REFERENCES genres (id) ON DELETE SET NULL,
  cover_url      TEXT,
  release_year   SMALLINT CHECK (release_year BETWEEN 1900 AND 2100),
  -- Notas da corda mais grave para a mais aguda, separadas por espaco
  tuning         TEXT NOT NULL DEFAULT 'E A D G'
                 CHECK (tuning ~ '^[A-G][#b]?( [A-G][#b]?){3,5}$'),
  musical_key    TEXT CHECK (musical_key ~ '^[A-G][#b]?m?$'),
  bpm            SMALLINT CHECK (bpm BETWEEN 20 AND 400),
  difficulty     TEXT NOT NULL DEFAULT 'iniciante'
                 CHECK (difficulty IN ('iniciante', 'intermediario', 'avancado')),
  status         TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  -- Origem declarada do conteudo: exigida para publicar (direitos autorais)
  content_origin TEXT CHECK (content_origin IN ('original', 'licensed', 'authorized', 'public_domain')),
  rights_note    TEXT NOT NULL DEFAULT '',
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  -- O album precisa pertencer ao mesmo artista da musica
  FOREIGN KEY (album_id, artist_id) REFERENCES albums (id, artist_id) ON DELETE SET NULL (album_id),
  CHECK (status = 'draft' OR content_origin IS NOT NULL)
);
CREATE INDEX songs_artist_idx ON songs (artist_id);
CREATE INDEX songs_album_idx ON songs (album_id);
CREATE INDEX songs_genre_idx ON songs (genre_id);
CREATE INDEX songs_recent_idx ON songs (status, created_at DESC);
CREATE INDEX songs_search_idx ON songs USING gin (search_text(title) gin_trgm_ops);

CREATE TABLE song_sections (
  id       INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  song_id  INTEGER NOT NULL REFERENCES songs (id) ON DELETE CASCADE,
  type     TEXT NOT NULL CHECK (type IN ('introducao', 'verso', 'pre-refrao', 'refrao', 'ponte', 'solo', 'final')),
  label    TEXT NOT NULL DEFAULT '',
  position SMALLINT NOT NULL,
  start_ms INTEGER CHECK (start_ms >= 0),
  end_ms   INTEGER,
  UNIQUE (song_id, position),
  UNIQUE (id, song_id),
  CHECK (end_ms IS NULL OR (start_ms IS NOT NULL AND end_ms > start_ms))
);

CREATE TABLE lyrics (
  id         INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  song_id    INTEGER NOT NULL,
  section_id INTEGER NOT NULL UNIQUE,
  content    TEXT NOT NULL,
  FOREIGN KEY (section_id, song_id) REFERENCES song_sections (id, song_id) ON DELETE CASCADE
);
CREATE INDEX lyrics_song_idx ON lyrics (song_id);

CREATE TABLE tablatures (
  id         INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  song_id    INTEGER NOT NULL,
  section_id INTEGER NOT NULL UNIQUE,
  tuning     TEXT NOT NULL CHECK (tuning ~ '^[A-G][#b]?( [A-G][#b]?){3,5}$'),
  content    TEXT NOT NULL,
  FOREIGN KEY (section_id, song_id) REFERENCES song_sections (id, song_id) ON DELETE CASCADE
);
CREATE INDEX tablatures_song_idx ON tablatures (song_id);

CREATE TABLE videos (
  id          INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  song_id     INTEGER NOT NULL UNIQUE REFERENCES songs (id) ON DELETE CASCADE,
  provider    TEXT NOT NULL CHECK (provider IN ('youtube', 'vimeo')),
  external_id TEXT NOT NULL CHECK (external_id ~ '^[A-Za-z0-9_-]{5,20}$'),
  title       TEXT NOT NULL DEFAULT '',
  -- TRUE somente quando as marcacoes de tempo dos trechos correspondem a este video
  is_synced   BOOLEAN NOT NULL DEFAULT FALSE
);

-- ---------- Interacoes ----------
CREATE TABLE favorites (
  user_id    INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  song_id    INTEGER NOT NULL REFERENCES songs (id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, song_id)
);
CREATE INDEX favorites_song_idx ON favorites (song_id);

CREATE TABLE views (
  id           BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  song_id      INTEGER NOT NULL REFERENCES songs (id) ON DELETE CASCADE,
  user_id      INTEGER REFERENCES users (id) ON DELETE SET NULL,
  -- HMAC de IP + navegador: evita contagem repetida sem guardar o IP
  visitor_hash TEXT NOT NULL,
  viewed_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX views_song_visitor_idx ON views (song_id, visitor_hash, viewed_at DESC);
CREATE INDEX views_date_idx ON views (viewed_at);
CREATE INDEX views_user_idx ON views (user_id);

CREATE TRIGGER users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER artists_updated_at BEFORE UPDATE ON artists FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER songs_updated_at BEFORE UPDATE ON songs FOR EACH ROW EXECUTE FUNCTION set_updated_at();
