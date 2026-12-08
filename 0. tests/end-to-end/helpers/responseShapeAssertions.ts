export const PUBLIC_EVENT_RESPONSE_KEYS = [
    "attendee_count",
    "capacity",
    "description",
    "end_time",
    "id",
    "image_url",
    "name",
    "start_time",
    "venue_address",
    "venue_id",
    "venue_name",
] as const;

export const PUBLIC_EVENT_DETAIL_RESPONSE_KEYS = [
    "capacity",
    "description",
    "end_time",
    "id",
    "image_url",
    "name",
    "start_time",
    "venue_address",
    "venue_id",
    "venue_name",
] as const;

export const PUBLIC_EVENT_AVAILABILITY_RESPONSE_KEYS = [
    "available",
    "booked",
    "capacity",
] as const;

export const PUBLIC_VENUE_RESPONSE_KEYS = [
    "accessibility_features",
    "address",
    "amenities",
    "description",
    "id",
    "image_url",
    "name",
    "transit_info",
    "venue_type",
] as const;

export const BOOKING_CREATE_RESPONSE_KEYS = [
    "created_at",
    "event_id",
    "id",
    "status",
    "user_id",
] as const;

export const BOOKING_HISTORY_RESPONSE_KEYS = [
    "cancelled_at",
    "created_at",
    "end_time",
    "event_id",
    "event_name",
    "id",
    "image_url",
    "start_time",
    "status",
    "user_id",
    "venue_address",
    "venue_name",
] as const;

export function expectExactKeys(
    value: unknown,
    expectedKeys: readonly string[],
): void {
    if (
        value === null ||
        typeof value !== "object" ||
        Array.isArray(value)
    ) {
        throw new Error("Expected an API response item to be a JSON object.");
    }

    expect(Object.keys(value).sort()).toEqual([...expectedKeys].sort());
}
