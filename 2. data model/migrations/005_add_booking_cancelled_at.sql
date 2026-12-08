-- Persist the time at which a confirmed booking is cancelled.
-- Historical cancelled bookings are backfilled separately in migration 006.

ALTER TABLE bookings
    ADD COLUMN IF NOT EXISTS cancelled_at TIMESTAMPTZ;
