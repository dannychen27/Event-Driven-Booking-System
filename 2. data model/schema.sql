CREATE EXTENSION IF NOT EXISTS vector;

-- So I'd say your next mini-milestone is:
--
-- Turn this conceptual schema into a proper relational schema with PKs, FKs,
-- UNIQUE constraints, CHECK constraints, and indexes.
--
-- You're actually at a nice transition point: the entities are mostly settled;
-- now we're designing the invariants.


CREATE TABLE users (
    id          SERIAL          PRIMARY KEY,
    name        VARCHAR(255)    NOT NULL,
    email       VARCHAR(255)    NOT NULL
);


CREATE TABLE venues (
    id                      SERIAL          PRIMARY KEY,
    name                    VARCHAR(255)    NOT NULL,
    address                 VARCHAR(255)    NOT NULL,
    description             TEXT,
    venue_type              VARCHAR(100),
    image_url               TEXT,
    amenities               TEXT[]          NOT NULL DEFAULT '{}',
    accessibility_features  TEXT[]          NOT NULL DEFAULT '{}',
    transit_info            TEXT
);


CREATE TABLE events (
    id          SERIAL          PRIMARY KEY,
    name        VARCHAR(255)    NOT NULL,
    description TEXT,
    venue_id    INT             NOT NULL REFERENCES venues(id),
    start_time  TIMESTAMPTZ     NOT NULL,
    end_time    TIMESTAMPTZ     NOT NULL,
    capacity    INT             NOT NULL CHECK (capacity > 0),
    image_url   TEXT,
    CHECK (start_time < end_time)
);


CREATE TABLE bookings (
    id          SERIAL          PRIMARY KEY,
    user_id     INT             NOT NULL REFERENCES users(id),
    event_id    INT             NOT NULL REFERENCES events(id),
    created_at  TIMESTAMPTZ     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    cancelled_at TIMESTAMPTZ,
    status      VARCHAR(20)     NOT NULL DEFAULT 'confirmed'
                CHECK (status IN ('confirmed', 'cancelled'))
);


CREATE TABLE booking_holds (
    id          SERIAL          PRIMARY KEY,
    user_id     INT             NOT NULL REFERENCES users(id),
    event_id    INT             NOT NULL REFERENCES events(id),
    created_at  TIMESTAMPTZ     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    expires_at  TIMESTAMPTZ     NOT NULL,
    status      VARCHAR(20)     NOT NULL DEFAULT 'active'
                                CHECK (status IN ('active', 'confirmed', 'expired', 'cancelled')),
    CHECK (expires_at > created_at)
);


CREATE TABLE idempotency_requests (
    id                  SERIAL          PRIMARY KEY,
    user_id             INT             NOT NULL REFERENCES users(id),
    operation           VARCHAR(50)     NOT NULL
        CHECK (operation IN ('create_booking', 'confirm_hold')),
    idempotency_key     VARCHAR(255)    NOT NULL,
    request_hash        CHAR(64)        NOT NULL
        CHECK (request_hash ~ '^[a-f0-9]{64}$'),
    response_status     INT             NOT NULL
        CHECK (response_status BETWEEN 200 AND 299),
    response_body       JSONB           NOT NULL,
    created_at          TIMESTAMPTZ     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (user_id, operation, idempotency_key)
);

-- Store semantic representations separately from authoritative source records.
-- Event and venue documents can be independently embedded and refreshed.

CREATE TABLE document_embeddings (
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
