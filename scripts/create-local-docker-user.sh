#!/usr/bin/env bash

set -euo pipefail

echo "Starting local Docker PostgreSQL..."

docker compose -f compose.yaml -f compose.dev.yaml --profile dev up -d postgres

echo "Creating/verifying local development user..."

docker compose -f compose.yaml -f compose.dev.yaml --profile dev exec -T postgres \
	psql -U event_booking -d event_booking_docker \
	-v ON_ERROR_STOP=1 <<'SQL'

DO $$
BEGIN
	IF current_database() <> 'event_booking_docker' THEN
		RAISE EXCEPTION 'Unexpected database: %', current_database();
	END IF;

	IF current_user <> 'event_booking' THEN
		RAISE EXCEPTION 'Unexpected database user: %', current_user;
	END IF;

	IF to_regclass('public.users') IS NULL THEN
		RAISE EXCEPTION 'Table public.users does not exist.';
	END IF;
END
$$;

INSERT INTO public.users (id, name, email)
VALUES (1, 'Local Development User', 'local-user@booking.local')
ON CONFLICT (id) DO NOTHING;

SELECT setval(
	pg_get_serial_sequence('public.users', 'id'),
	GREATEST(COALESCE(MAX(id), 1), 1)
)
FROM public.users;

SELECT id, name, email
FROM public.users
WHERE id = 1;

SQL

echo ""
echo "Local Docker user setup completed."
