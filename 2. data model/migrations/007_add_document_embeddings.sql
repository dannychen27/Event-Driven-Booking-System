-- Add pgvector-backed semantic document storage.
-- Source records remain authoritative; embeddings are derived data.
-- Requires the trusted pgvector extension available on the target PostgreSQL server.

CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE IF NOT EXISTS document_embeddings (
    id              BIGSERIAL       PRIMARY KEY,
    event_id        INT             REFERENCES events(id) ON DELETE CASCADE,
    venue_id        INT             REFERENCES venues(id) ON DELETE CASCADE,
    chunk_index     INT             NOT NULL DEFAULT 0
                    CHECK (chunk_index >= 0),
    content         TEXT            NOT NULL
                    CHECK (BTRIM(content) <> ''),
    content_hash    VARCHAR(64)     NOT NULL
                    CHECK (content_hash ~ '^[a-f0-9]{64}$'),
    embedding       VECTOR(768)     NOT NULL,
    embedding_model VARCHAR(100)   NOT NULL
                    CHECK (BTRIM(embedding_model) <> ''),
    created_at      TIMESTAMPTZ     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMPTZ     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CHECK (
        (event_id IS NOT NULL AND venue_id IS NULL)
        OR
        (event_id IS NULL AND venue_id IS NOT NULL)
    )
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_document_embeddings_event_chunk
    ON document_embeddings(event_id, chunk_index)
    WHERE event_id IS NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS idx_document_embeddings_venue_chunk
    ON document_embeddings(venue_id, chunk_index)
    WHERE venue_id IS NOT NULL;
