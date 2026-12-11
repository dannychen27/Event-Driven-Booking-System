import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import {
	EventAvailability,
	EventWithAttendeeCount,
} from '../types/events/events.types';
import {
	TimeInterval,
	TimeOfDay,
	TimeRange,
} from '../types/search/time-range.types';
import { buildEventDateRangeFilters } from './events.helpers';
import { buildTimeOfDayIntervals } from '../search/time-of-day-intervals';

@Injectable()
export class EventsService {
	constructor(private readonly db: DatabaseService) {}

	async getAllEvents() {
		const result = await this.db.query(`
      SELECT
        e.id,
        e.name,
        e.description,
        e.venue_id,
        e.start_time,
        e.end_time,
        e.capacity,
        e.image_url,
        v.name AS venue_name,
        v.address AS venue_address,
        COALESCE(booking_counts.attendee_count, 0)::int AS attendee_count
      FROM events e
      JOIN venues v ON e.venue_id = v.id
      LEFT JOIN (
        SELECT event_id, COUNT(*)::int AS attendee_count
        FROM bookings
        WHERE status = 'confirmed'
        GROUP BY event_id
      ) booking_counts ON booking_counts.event_id = e.id;
    `);
		return result.rows;
	}

	async getAvailability(event_id: number) {
		const eventResult = await this.db.query(
			`
            SELECT id, start_time, end_time, capacity
            FROM events
            WHERE id = $1;
        `,
			[event_id],
		);
		if (eventResult.rows.length === 0) {
			throw new NotFoundException(`Event ${event_id} not found`);
		}

		const availabilityResult = await this.db.query<EventAvailability>(
			`
          SELECT
            e.capacity,
            COALESCE(b.booking_count, 0)::int AS booked,
            (
              e.capacity
                - COALESCE(b.booking_count, 0)
                - COALESCE(h.hold_count, 0)
              )::int AS available
          FROM events e
                 LEFT JOIN (
            SELECT event_id, COUNT(*)::int AS booking_count
            FROM bookings
            WHERE status = 'confirmed'
            GROUP BY event_id
          ) b ON b.event_id = e.id
                 LEFT JOIN (
            SELECT event_id, COUNT(*)::int AS hold_count
            FROM booking_holds
            WHERE status = 'active'
              AND expires_at > statement_timestamp()
            GROUP BY event_id
          ) h ON h.event_id = e.id
          WHERE e.id = $1;
        `,
			[event_id],
		);
		// if event has no bookings, all spots are available
		return availabilityResult.rows[0];
	}

	async searchEvents(filters: {
		keyword?: string;
		startAfter?: string;
		startBefore?: string;
		includePastEvents?: boolean;
		includeFutureEvents?: boolean;
		timeOfDay?: TimeOfDay[];
		timeRange?: TimeRange;
		timeIntervals?: TimeInterval[];
	}) {
		const conditions: string[] = [];
		const params: unknown[] = [];

		if (filters.keyword) {
			params.push(`%${filters.keyword}%`);
			conditions.push(
				`(e.name ILIKE $${params.length} OR v.name ILIKE $${params.length})`,
			);
		}

		const dateRangeFilters = buildEventDateRangeFilters({
			startAfter: filters.startAfter,
			startBefore: filters.startBefore,
			includePastEvents: filters.includePastEvents,
			includeFutureEvents: filters.includeFutureEvents,
			timeIntervals:
				filters.timeIntervals !== undefined
					? filters.timeIntervals
					: buildTimeOfDayIntervals(filters.timeOfDay),
			timeRange: filters.timeRange,
			initialParamCount: params.length,
		});

		conditions.push(...dateRangeFilters.conditions);
		params.push(...dateRangeFilters.params);

		const whereClause = conditions.length
			? `WHERE ${conditions.join(' AND ')}`
			: '';

		const result = await this.db.query<EventWithAttendeeCount>(
			`
            SELECT
                e.id,
        e.name,
        e.description,
        e.venue_id,
        e.start_time,
        e.end_time,
        e.capacity,
        e.image_url,
                v.name AS venue_name,
                v.address AS venue_address,
                COALESCE(booking_counts.attendee_count, 0)::int AS attendee_count
            FROM events e
            JOIN venues v ON e.venue_id = v.id
            LEFT JOIN (
                SELECT event_id, COUNT(*)::int AS attendee_count
                FROM bookings
                WHERE status = 'confirmed'
                GROUP BY event_id
            ) booking_counts ON booking_counts.event_id = e.id
                ${whereClause}
            ORDER BY e.start_time ASC;
        `,
			params,
		);

		return result.rows;
	}

	async getEventsByIds(ids: number[]): Promise<EventWithAttendeeCount[]> {
		if (ids.length === 0) {
			return [];
		}

		const result = await this.db.query<EventWithAttendeeCount>(
			`
        SELECT
          e.id,
          e.name,
          e.description,
          e.venue_id,
          e.start_time,
          e.end_time,
          e.capacity,
          e.image_url,
          v.name AS venue_name,
          v.address AS venue_address,
          COALESCE(booking_counts.attendee_count, 0)::int AS attendee_count
        FROM events e
        JOIN venues v ON e.venue_id = v.id
        LEFT JOIN (
          SELECT event_id, COUNT(*)::int AS attendee_count
          FROM bookings
          WHERE status = 'confirmed'
          GROUP BY event_id
        ) booking_counts ON booking_counts.event_id = e.id
        WHERE e.id = ANY($1::int[])
        ORDER BY array_position($1::int[], e.id);
      `,
			[ids],
		);

		return result.rows;
	}

	async searchEventCandidates(filters: {
		startAfter?: string;
		startBefore?: string;
		includePastEvents?: boolean;
		includeFutureEvents?: boolean;
		timeOfDay?: TimeOfDay[];
		timeRange?: TimeRange;
		timeIntervals?: TimeInterval[];
	}) {
		const timeIntervals =
			filters.timeIntervals !== undefined
				? filters.timeIntervals
				: buildTimeOfDayIntervals(filters.timeOfDay);

		const { conditions, params } = buildEventDateRangeFilters({
			startAfter: filters.startAfter,
			startBefore: filters.startBefore,
			includePastEvents: filters.includePastEvents,
			includeFutureEvents: filters.includeFutureEvents,
			timeIntervals,
			timeRange: filters.timeRange,
		});

		const whereClause = conditions.length
			? `WHERE ${conditions.join(' AND ')}`
			: '';

		const result = await this.db.query<EventWithAttendeeCount>(
			`
        SELECT
          e.id,
        e.name,
        e.description,
        e.venue_id,
        e.start_time,
        e.end_time,
        e.capacity,
        e.image_url,
          v.name AS venue_name,
          v.address AS venue_address,
          COALESCE(booking_counts.attendee_count, 0)::int AS attendee_count
        FROM events e
        JOIN venues v ON e.venue_id = v.id
        LEFT JOIN (
          SELECT event_id, COUNT(*)::int AS attendee_count
          FROM bookings
          WHERE status = 'confirmed'
          GROUP BY event_id
        ) booking_counts ON booking_counts.event_id = e.id
        ${whereClause}
        ORDER BY e.start_time ASC;
      `,
			params,
		);

		return result.rows;
	}

	async getEvent(event_id: number) {
		const eventResult = await this.db.query(
			`
        SELECT
            e.id,
        e.name,
        e.description,
        e.venue_id,
        e.start_time,
        e.end_time,
        e.capacity,
        e.image_url,
            v.name AS venue_name,
            v.address AS venue_address
        FROM events e
        JOIN venues v ON e.venue_id = v.id
        WHERE e.id = $1;
        `,
			[event_id],
		);
		if (eventResult.rows.length === 0) {
			throw new NotFoundException(`Event ${event_id} not found`);
		}
		return eventResult.rows[0];
	}
}
