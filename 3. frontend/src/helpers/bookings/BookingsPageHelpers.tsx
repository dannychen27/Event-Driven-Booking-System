import type {
    Booking,
    BookingStatus,
} from "../../types/bookings/Booking.ts";
import BookingCard from "../../components/cards/BookingCard.tsx";
import EmptyState from "../../components/ui/EmptyState.tsx";

export type BookingFilter =
    | "all"
    | "upcoming"
    | "happening-now"
    | "past"
    | "cancelled";

export function filterBookings(
    bookings: Booking[],
    filter: BookingFilter,
    now: Date = new Date(),
): Booking[] {
    if (filter === "all") {
        return bookings;
    }

    if (filter === "cancelled") {
        return bookings.filter((booking) => booking.status === "cancelled");
    }

    const nowTime = now.getTime();

    return bookings.filter((booking) => {
        if (
            booking.status !== "confirmed"
            || !booking.start_time
            || !booking.end_time
        ) {
            return false;
        }

        const startTime = new Date(booking.start_time).getTime();
        const endTime = new Date(booking.end_time).getTime();

        if (
            Number.isNaN(startTime)
            || Number.isNaN(endTime)
            || endTime <= startTime
        ) {
            return false;
        }

        switch (filter) {
            case "upcoming":
                return startTime > nowTime;
            case "happening-now":
                return startTime <= nowTime && nowTime < endTime;
            case "past":
                return endTime <= nowTime;
            default:
                return false;
        }
    });
}

export function getBookingFilterEmptyMessage(filter: BookingFilter): string {
    const messages: Record<BookingFilter, string> = {
        all: "You haven't made any bookings yet.",
        upcoming: "You have no upcoming bookings.",
        "happening-now": "You have no bookings happening right now.",
        past: "You have no past bookings.",
        cancelled: "You have no cancelled bookings.",
    };

    return messages[filter];
}

export function displayNoBookings(filter: BookingFilter = "all") {
    return (
        <EmptyState
            variant="bookings"
            title={filter === "all" ? "Your next experience starts here" : "No bookings to show"}
            description={getBookingFilterEmptyMessage(filter)}
        />
    );
}

export function displayAllBookings(
    bookings: Booking[],
    onBookingCancelled: (id: number, status: BookingStatus, cancelled_at: string | null) => void,
) {
    return (
        <div className="bookings-list" role="region" aria-label="Booking results">
            {bookings.map((booking) => (
                <BookingCard
                    key={booking.id}
                    booking={booking}
                    onBookingCancelled={(result) => {
                        onBookingCancelled(result.id, result.status, result.cancelled_at);
                    }}
                />
            ))}
        </div>
    );
}
