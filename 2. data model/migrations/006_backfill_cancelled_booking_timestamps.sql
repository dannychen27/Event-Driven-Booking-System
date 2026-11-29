-- Backfill plausible cancellation timestamps for historical cancelled bookings.
--
-- These timestamps are synthetic estimates, not verified historical audit times.
-- The booking ID determines the offset, making the backfill deterministic.
-- Existing timestamps are never overwritten.

WITH candidates AS (
  SELECT
    b.id,
    b.created_at,
    e.start_time,
    (
      'x' || SUBSTRING(MD5(b.id::TEXT), 1, 8)
    )::BIT(32)::BIGINT AS hash_value
  FROM bookings b
  JOIN events e
    ON e.id = b.event_id
  WHERE b.status = 'cancelled'
    AND b.cancelled_at IS NULL
),
generated AS (
  SELECT
    id,
    CASE
      WHEN start_time > created_at THEN
        created_at
          + (start_time - created_at)
          * (
            0.1 + 0.8 * hash_value / 4294967295.0
          )
      ELSE
        created_at
          + MAKE_INTERVAL(
            secs => 3600 + (hash_value % 259200)::INT
          )
    END AS generated_cancelled_at
  FROM candidates
)
UPDATE bookings b
SET cancelled_at = generated.generated_cancelled_at
FROM generated
WHERE b.id = generated.id
  AND b.status = 'cancelled'
  AND b.cancelled_at IS NULL;
