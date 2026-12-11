CREATE INDEX idx_events_venue_id
    ON events(venue_id);

CREATE INDEX idx_bookings_user_id
    ON bookings(user_id);

CREATE INDEX idx_bookings_event_id
    ON bookings(event_id);

-- Enforce one active hold per user per event.
CREATE UNIQUE INDEX idx_booking_holds_one_active_per_user_event
    ON booking_holds(user_id, event_id)
    WHERE status = 'active';

-- Support event capacity checks against active holds.
CREATE INDEX idx_booking_holds_event_expiration
    ON booking_holds(event_id, expires_at)
    WHERE status = 'active';

-- Support global cleanup of expired active holds.
CREATE INDEX idx_booking_holds_expiration
    ON booking_holds(expires_at, id)
    WHERE status = 'active';

-- Enforce one confirmed booking per user per event.
-- Cancelled bookings remain available as booking history.
CREATE UNIQUE INDEX idx_bookings_one_confirmed_per_user_event
    ON bookings(user_id, event_id)
    WHERE status = 'confirmed';

-- Enforce one embedding chunk per source and chunk position.
CREATE UNIQUE INDEX idx_document_embeddings_event_chunk
    ON document_embeddings(event_id, chunk_index)
    WHERE event_id IS NOT NULL;

CREATE UNIQUE INDEX idx_document_embeddings_venue_chunk
    ON document_embeddings(venue_id, chunk_index)
    WHERE venue_id IS NOT NULL;
