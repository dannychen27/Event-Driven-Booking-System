export const aiResearchConferenceBookingFixture = {
    id: 1,
    user_id: 1,
    event_id: 10,
    created_at: "2026-09-04T20:00:00Z",
    cancelled_at: null,
    status: "confirmed" as const,
    event_name: "AI Research Conference",
    start_time: "2026-09-11T14:00:00Z",
    end_time: "2026-09-11T17:00:00Z",
    venue_name: "Toronto Convention Centre",
    venue_address: "255 Front Street West",
};

export const torontoTechMeetupBookingFixture = {
    id: 2,
    user_id: 1,
    event_id: 20,
    created_at: "2026-09-05T20:00:00Z",
    cancelled_at: null,
    status: "confirmed" as const,
    event_name: "Toronto Tech Meetup",
    start_time: "2026-09-10T18:00:00Z",
    end_time: "2026-09-10T20:00:00Z",
    venue_name: "Innovation Hub",
    venue_address: "100 King Street West",
};

export const bookingHistoryFixture = [
    torontoTechMeetupBookingFixture,
    aiResearchConferenceBookingFixture,
];
