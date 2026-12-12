export const E2E_EVENT_DATE = process.env.E2E_EVENT_DATE;

if (!E2E_EVENT_DATE || !/^\d{4}-\d{2}-\d{2}$/.test(E2E_EVENT_DATE)) {
    throw new Error("E2E_EVENT_DATE must be set to a valid YYYY-MM-DD date.");
}

const eventTimestamp = (time: string): string =>
    `${E2E_EVENT_DATE}T${time}.000Z`;

const { DateTime } = require("luxon");

const calendarStart = DateTime.fromISO(E2E_EVENT_DATE, {
    zone: "America/Toronto",
}).startOf("day");

if (!calendarStart.isValid) {
    throw new Error(`Invalid E2E_EVENT_DATE: ${E2E_EVENT_DATE}`);
}

export const E2E_CALENDAR_RANGE = {
    startAfter: calendarStart.toUTC().toISO({
        suppressMilliseconds: false,
    }),
    startBefore: calendarStart.plus({ days: 1 }).toUTC().toISO({
        suppressMilliseconds: false,
    }),
};

export const E2E_TEST_EVENT_FIXTURE = {
    id: 1,
    name: "E2E Test Event",
    venue_id: 1,
    venue_name: "E2E Test Venue",
    venue_address: "1 Test Street",
    start_time: eventTimestamp("10:00:00"),
    end_time: eventTimestamp("11:00:00"),
    capacity: 10,
};

export const E2E_CONFLICTING_EVENT_FIXTURE = {
    id: 2,
    name: "E2E Conflicting Event",
    venue_id: 1,
    venue_name: "E2E Test Venue",
    venue_address: "1 Test Street",
    start_time: eventTimestamp("10:30:00"),
    end_time: eventTimestamp("11:30:00"),
    capacity: 10,
};

export const E2E_FULL_EVENT_FIXTURE = {
    id: 3,
    name: "E2E Full Event",
    venue_id: 1,
    venue_name: "E2E Test Venue",
    venue_address: "1 Test Street",
    start_time: eventTimestamp("12:00:00"),
    end_time: eventTimestamp("13:00:00"),
    capacity: 1,
};

export const E2E_NONEXISTENT_EVENT_ID = 999;
