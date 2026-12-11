-- Database-level assertions for document_embeddings.
-- All fixtures and changes are rolled back at the end.
-- Requires the pgvector extension and the canonical application schema.

BEGIN;

DO $$
DECLARE
    fixture_venue_id INT;
    fixture_event_id INT;
    valid_embedding VECTOR;
    invalid_embedding VECTOR;
    affected_rows INT;
BEGIN
    -- Build vectors at runtime rather than maintaining hundreds of literals.
    valid_embedding :=
        ('[' || array_to_string(array_fill(0.1::REAL, ARRAY[768]), ',') || ']')::VECTOR;

    invalid_embedding :=
        ('[' || array_to_string(array_fill(0.1::REAL, ARRAY[767]), ',') || ']')::VECTOR;

    INSERT INTO venues (name, address)
    VALUES ('Embedding Constraint Test Venue', 'Test Address')
    RETURNING id INTO fixture_venue_id;

    INSERT INTO events (
        name, venue_id, start_time, end_time, capacity
    )
    VALUES (
        'Embedding Constraint Test Event',
        fixture_venue_id,
        CURRENT_TIMESTAMP + INTERVAL '1 day',
        CURRENT_TIMESTAMP + INTERVAL '2 days',
        10
    )
    RETURNING id INTO fixture_event_id;

    -- Valid event document.
    INSERT INTO document_embeddings (
        event_id, chunk_index, content, content_hash,
        embedding, embedding_model
    )
    VALUES (
        fixture_event_id, 0, 'Test event content',
        REPEAT('a', 64), valid_embedding, 'gemini-embedding-2'
    );

    -- Valid venue document.
    INSERT INTO document_embeddings (
        venue_id, chunk_index, content, content_hash,
        embedding, embedding_model
    )
    VALUES (
        fixture_venue_id, 0, 'Test venue content',
        REPEAT('b', 64), valid_embedding, 'gemini-embedding-2'
    );

    RAISE NOTICE 'PASS: valid event and venue embeddings can be inserted';

    -- Neither source supplied.
    BEGIN
        INSERT INTO document_embeddings (
            content, content_hash, embedding, embedding_model
        )
        VALUES (
            'Invalid document', REPEAT('c', 64),
            valid_embedding, 'gemini-embedding-2'
        );
        RAISE EXCEPTION 'FAIL: expected source CHECK constraint to reject missing source';
    EXCEPTION WHEN check_violation THEN
        RAISE NOTICE 'PASS: exactly-one-source constraint rejects missing source';
    END;

    -- Both sources supplied.
    BEGIN
        INSERT INTO document_embeddings (
            event_id, venue_id, content, content_hash,
            embedding, embedding_model
        )
        VALUES (
            fixture_event_id, fixture_venue_id,
            'Invalid document', REPEAT('c', 64),
            valid_embedding, 'gemini-embedding-2'
        );
        RAISE EXCEPTION 'FAIL: expected source CHECK constraint to reject two sources';
    EXCEPTION WHEN check_violation THEN
        RAISE NOTICE 'PASS: exactly-one-source constraint rejects two sources';
    END;

    -- Negative chunk index.
    BEGIN
        INSERT INTO document_embeddings (
            event_id, chunk_index, content, content_hash,
            embedding, embedding_model
        )
        VALUES (
            fixture_event_id, -1, 'Invalid chunk',
            REPEAT('c', 64), valid_embedding, 'gemini-embedding-2'
        );
        RAISE EXCEPTION 'FAIL: expected negative chunk index to be rejected';
    EXCEPTION WHEN check_violation THEN
        RAISE NOTICE 'PASS: negative chunk index rejected';
    END;

    -- Empty content.
    BEGIN
        INSERT INTO document_embeddings (
            event_id, content, content_hash, embedding, embedding_model
        )
        VALUES (
            fixture_event_id, '   ', REPEAT('c', 64),
            valid_embedding, 'gemini-embedding-2'
        );
        RAISE EXCEPTION 'FAIL: expected empty content to be rejected';
    EXCEPTION WHEN check_violation THEN
        RAISE NOTICE 'PASS: empty content rejected';
    END;

    -- Malformed content hash.
    BEGIN
        INSERT INTO document_embeddings (
            event_id, content, content_hash, embedding, embedding_model
        )
        VALUES (
            fixture_event_id, 'Invalid hash', 'not-a-sha256-hash',
            valid_embedding, 'gemini-embedding-2'
        );
        RAISE EXCEPTION 'FAIL: expected malformed hash to be rejected';
    EXCEPTION WHEN check_violation THEN
        RAISE NOTICE 'PASS: malformed content hash rejected';
    END;

    -- Empty model identifier.
    BEGIN
        INSERT INTO document_embeddings (
            event_id, content, content_hash, embedding, embedding_model
        )
        VALUES (
            fixture_event_id, 'Invalid model', REPEAT('c', 64),
            valid_embedding, '   '
        );
        RAISE EXCEPTION 'FAIL: expected empty model identifier to be rejected';
    EXCEPTION WHEN check_violation THEN
        RAISE NOTICE 'PASS: empty model identifier rejected';
    END;

    -- Missing event foreign key.
    BEGIN
        INSERT INTO document_embeddings (
            event_id, content, content_hash, embedding, embedding_model
        )
        VALUES (
            -1, 'Invalid event reference', REPEAT('c', 64),
            valid_embedding, 'gemini-embedding-2'
        );
        RAISE EXCEPTION 'FAIL: expected missing event foreign key to be rejected';
    EXCEPTION WHEN foreign_key_violation THEN
        RAISE NOTICE 'PASS: missing event foreign key rejected';
    END;

    -- Missing venue foreign key.
    BEGIN
        INSERT INTO document_embeddings (
            venue_id, content, content_hash, embedding, embedding_model
        )
        VALUES (
            -1, 'Invalid venue reference', REPEAT('c', 64),
            valid_embedding, 'gemini-embedding-2'
        );
        RAISE EXCEPTION 'FAIL: expected missing venue foreign key to be rejected';
    EXCEPTION WHEN foreign_key_violation THEN
        RAISE NOTICE 'PASS: missing venue foreign key rejected';
    END;

    -- Duplicate event/chunk pair.
    BEGIN
        INSERT INTO document_embeddings (
            event_id, chunk_index, content, content_hash,
            embedding, embedding_model
        )
        VALUES (
            fixture_event_id, 0, 'Duplicate event chunk',
            REPEAT('d', 64), valid_embedding, 'gemini-embedding-2'
        );
        RAISE EXCEPTION 'FAIL: expected duplicate event chunk to be rejected';
    EXCEPTION WHEN unique_violation THEN
        RAISE NOTICE 'PASS: duplicate event/chunk pair rejected';
    END;

    -- Duplicate venue/chunk pair.
    BEGIN
        INSERT INTO document_embeddings (
            venue_id, chunk_index, content, content_hash,
            embedding, embedding_model
        )
        VALUES (
            fixture_venue_id, 0, 'Duplicate venue chunk',
            REPEAT('d', 64), valid_embedding, 'gemini-embedding-2'
        );
        RAISE EXCEPTION 'FAIL: expected duplicate venue chunk to be rejected';
    EXCEPTION WHEN unique_violation THEN
        RAISE NOTICE 'PASS: duplicate venue/chunk pair rejected';
    END;

    -- Incorrect vector dimensionality.
    BEGIN
        INSERT INTO document_embeddings (
            event_id, chunk_index, content, content_hash,
            embedding, embedding_model
        )
        VALUES (
            fixture_event_id, 1, 'Wrong dimensionality',
            REPEAT('e', 64), invalid_embedding, 'gemini-embedding-2'
        );
        RAISE EXCEPTION 'FAIL: expected 767-dimensional vector to be rejected';
    EXCEPTION WHEN data_exception THEN
        RAISE NOTICE 'PASS: incorrect vector dimensionality rejected';
    END;

    -- Event deletion cascades to its embedding.
    DELETE FROM events WHERE id = fixture_event_id;

    SELECT COUNT(*) INTO affected_rows
    FROM document_embeddings
    WHERE event_id = fixture_event_id;

    IF affected_rows <> 0 THEN
        RAISE EXCEPTION 'FAIL: event deletion did not cascade to embeddings';
    END IF;

    RAISE NOTICE 'PASS: event deletion cascades to its embeddings';

    -- Venue deletion cascades to its embedding.
    DELETE FROM venues WHERE id = fixture_venue_id;

    SELECT COUNT(*) INTO affected_rows
    FROM document_embeddings
    WHERE venue_id = fixture_venue_id;

    IF affected_rows <> 0 THEN
        RAISE EXCEPTION 'FAIL: venue deletion did not cascade to embeddings';
    END IF;

    RAISE NOTICE 'PASS: venue deletion cascades to its embeddings';
END;
$$;

ROLLBACK;
