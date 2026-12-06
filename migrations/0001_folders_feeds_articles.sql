-- Cartelle, feed e notizie (docs/analysis.md §6). Nomi in inglese; la corrispondenza con l'analisi è lì.

CREATE TABLE folder (
  id         bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name       text NOT NULL CHECK (length(btrim(name)) BETWEEN 1 AND 200),
  position   integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX folder_name_key ON folder (lower(btrim(name)));

CREATE TYPE feed_status AS ENUM ('active', 'error', 'suspended');

CREATE TABLE feed (
  id                 bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  -- cancellare una cartella sposta i suoi feed fuori cartella
  folder_id          bigint REFERENCES folder (id) ON DELETE SET NULL,
  title              text NOT NULL CHECK (length(btrim(title)) BETWEEN 1 AND 300),
  -- l'indirizzo può contenere token personali: solo cifrato (AES-256-GCM) e con l'impronta HMAC per i doppioni
  feed_url_enc       bytea NOT NULL,
  feed_url_hash      bytea NOT NULL UNIQUE,
  site_url           text,
  notify             boolean NOT NULL DEFAULT false,
  etag               text,
  last_modified      text,
  last_checked_at    timestamptz,
  next_check_at      timestamptz NOT NULL DEFAULT now(),
  status             feed_status NOT NULL DEFAULT 'active',
  consecutive_errors integer NOT NULL DEFAULT 0 CHECK (consecutive_errors >= 0),
  last_error         text,
  position           integer NOT NULL DEFAULT 0,
  created_at         timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX feed_folder_id_idx ON feed (folder_id);
CREATE INDEX feed_next_check_at_idx ON feed (next_check_at) WHERE status <> 'suspended';

CREATE TYPE extraction_status AS ENUM ('pending', 'done', 'failed', 'unavailable');

CREATE TABLE article (
  id                bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  -- vuoto se il feed è stato cancellato: restano solo le notizie con la stella, con il nome della fonte copiato
  feed_id           bigint REFERENCES feed (id) ON DELETE SET NULL,
  source_name       text NOT NULL,
  guid              text NOT NULL,
  url               text,
  title             text,
  author            text,
  summary_html      text,
  image_url         text,
  published_at      timestamptz,
  arrived_at        timestamptz NOT NULL DEFAULT now(),
  content_html      text,
  extraction_status extraction_status NOT NULL DEFAULT 'pending',
  read_at           timestamptz,
  starred_at        timestamptz,
  UNIQUE (feed_id, guid)
);
CREATE INDEX article_feed_id_idx ON article (feed_id);
-- elenco dei non letti, dal più recente (con l'id come secondo criterio, ui.md §6)
CREATE INDEX article_unread_idx ON article (published_at DESC, id DESC) WHERE read_at IS NULL;
CREATE INDEX article_starred_idx ON article (starred_at DESC, id DESC) WHERE starred_at IS NOT NULL;
