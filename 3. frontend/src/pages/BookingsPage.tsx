import { useEffect, useState } from "react";
import type { Booking, BookingStatus } from "../types/bookings/Booking.ts";
import { getBookingHistory } from "../api/bookings.ts";
import { BOOKING_USER_ID } from "../constants/bookings/booking.ts";
import "../styles/pages/booking-page.css";
import TimeFormatToggle from "../components/ui/TimeFormatToggle.tsx";
import "../styles/errors/empty-state-message.css";
import ErrorState from "../components/ui/ErrorState";
import LoadingState from "../components/ui/LoadingState";
import Skeleton from "../components/ui/Skeleton";
import BookingCardSkeleton from "../components/ui/skeletons/BookingCardSkeleton";
import BookingFilters from "../components/forms/BookingFilters";
import {
    displayAllBookings,
    displayNoBookings,
    filterBookings,
    type BookingFilter,
} from "../helpers/bookings/BookingsPageHelpers.tsx";

export default function BookingsPage() {
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [activeFilter, setActiveFilter] = useState<BookingFilter>("all");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [bookingsRetry, setBookingsRetry] = useState(0);

    const user_id = BOOKING_USER_ID;  // hardcoded for now...
    // TODO: when we create accounts, we can load that specific user's
    // TODO: bookings (using their own user_id instead of a hardcoded one).

    useEffect(() => {
        let isActive = true;

        async function fetchBookings() {
            if (import.meta.env.DEV) {
                const searchParams = new URLSearchParams(window.location.search);
                const demoState = searchParams.get("demoState");
                const legacySkeleton = searchParams.get("skeleton") === "bookings";

                if (demoState === "loading" || legacySkeleton) {
                    return;
                }

                if (demoState === "empty") {
                    setBookings([]);
                    setError("");
                    setLoading(false);
                    return;
                }

                if (demoState === "error") {
                    setError("failed");
                    setLoading(false);
                    return;
                }
            }

            try {
                const fetchedBookings = await getBookingHistory(user_id);

                if (isActive) {
                    setBookings(fetchedBookings);
                    setError("");
                }
            } catch {
                if (isActive) {
                    setError("failed");
                }
            } finally {
                if (isActive) {
                    setLoading(false);
                }
            }
        }

        void fetchBookings();

        return () => {
            isActive = false;
        };
    }, [bookingsRetry, user_id]);

    function retryBookings() {
        setError("");
        setLoading(true);
        setBookingsRetry((current) => current + 1);
    }

    function updateBookingStatus(
        id: number,
        status: BookingStatus,
        cancelled_at: string | null,
    ) {
        setBookings((currentBookings) =>
            currentBookings.map((booking) =>
                booking.id === id
                    ? { ...booking, status, cancelled_at }
                    : booking
            )
        );
    }

    if (loading) {
        return (
            <section
                className="bookings-page skeleton-loading"
                aria-busy="true"
            >
                <LoadingState message="Loading bookings..." />

                <h1>
                    <Skeleton width="13rem" height="2rem" variant="text" />
                </h1>

                <div className="bookings-page__toolbar" aria-hidden="true">
                    <div className="booking-filters booking-filters-skeleton">
                        <Skeleton height="2.75rem" className="booking-filters-skeleton__item booking-filters-skeleton__item--all" />
                        <Skeleton height="2.75rem" className="booking-filters-skeleton__item booking-filters-skeleton__item--upcoming" />
                        <Skeleton height="2.75rem" className="booking-filters-skeleton__item booking-filters-skeleton__item--happening-now" />
                        <Skeleton height="2.75rem" className="booking-filters-skeleton__item booking-filters-skeleton__item--past" />
                        <Skeleton height="2.75rem" className="booking-filters-skeleton__item booking-filters-skeleton__item--cancelled" />
                    </div>

                    <div className="calendar-time-format bookings-page__time-format booking-time-format-skeleton">
                        <Skeleton
                            width="2.5rem"
                            height="2rem"
                            className="booking-time-format-skeleton__item booking-time-format-skeleton__item--first"
                        />
                        <Skeleton
                            width="2.5rem"
                            height="2rem"
                            className="booking-time-format-skeleton__item booking-time-format-skeleton__item--last"
                        />
                    </div>
                </div>

                <div className="skeleton-loading__cards" aria-hidden="true">
                    <BookingCardSkeleton />
                    <BookingCardSkeleton />
                    <BookingCardSkeleton />
                </div>
            </section>
        );
    }

    if (error) {
        return (
            <ErrorState
                title="We couldn't load your bookings."
                description={
                    <>
                        <p>You can try the following:</p>
                        <ul>
                            <li>Check your internet connection and try again.</li>
                            <li>Refresh the page.</li>
                            <li>Wait a moment and try again.</li>
                        </ul>
                    </>
                }
                onRetry={retryBookings}
                retryLabel="Try again"
                className="error-state--page"
            />
        );
    }

    const visibleBookings = filterBookings(bookings, activeFilter);

    return (
        <div className="bookings-page">
            <h1>Booking History</h1>

            <div className="bookings-page__toolbar">
                <BookingFilters
                    activeFilter={activeFilter}
                    onFilterChange={setActiveFilter}
                />

                <TimeFormatToggle className="bookings-page__time-format" />
            </div>

            {bookings.length === 0
                ? displayNoBookings()
                : visibleBookings.length === 0
                    ? displayNoBookings(activeFilter)
                    : displayAllBookings(visibleBookings, updateBookingStatus)}
        </div>
    );
}
