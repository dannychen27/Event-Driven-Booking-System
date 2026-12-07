import type { Event } from "../../types/events/Event.ts";
import type { BookingHistoryStatus } from "../../types/events/EventCard.types.ts";
import EventCard from "../../components/cards/EventCard.tsx";
import EmptyState from "../../components/ui/EmptyState.tsx";

export function displayNoEvents(isSearchActive: boolean) {
    return (
        <EmptyState
            variant="events"
            title={isSearchActive ? "No matching events" : "No upcoming events"}
            description={isSearchActive
                ? "Try adjusting your search or filters."
                : "There are no events available right now. Check back soon for new listings."}
        />
    );
}

export function displayAllEvents(
    events: Event[],
    bookedEventIds: Set<number>,
    bookingHistoryStatus: BookingHistoryStatus,
    onBookingCreated: (eventId: number) => void,
) {
    return (
        <div className="events-page__grid">
            {events.map((event) => (
                <EventCard
                    key={event.id}
                    event={event}
                    isBooked={bookedEventIds.has(event.id)}
                    bookingHistoryStatus={bookingHistoryStatus}
                    onBookingCreated={onBookingCreated}
                />
            ))}
        </div>
    );
}
