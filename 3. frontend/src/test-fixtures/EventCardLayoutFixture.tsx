import { createRoot, type Root } from "react-dom/client";
import { flushSync } from "react-dom";
import { TimeFormatProvider } from "../contexts/TimeFormatContext";
import type { Event } from "../types/events/Event";
import EventCard from "../components/cards/EventCard";
import EventCardSkeleton from "../components/ui/skeletons/EventCardSkeleton";
import "../styles/theme.css";
import "./event-card-layout-fixture.css";

let root: Root | null = null;

const layoutEvent = {
  id: 9001,
  name: "Board Game Social: New Friends Edition",
  description:
    "Join us for a welcoming evening of modern board games, light strategy, and conversation. No experience or game collection is required. Our friendly hosts will help everyone find a table, learn the rules, and meet other people who enjoy discovering new games together.",
  venue_id: 1,
  venue_name: "The Great Hall",
  venue_address: "1087 Queen Street West, Toronto, Ontario",
  image_url: null,
  start_time: "2026-12-19T22:00:00Z",
  end_time: "2026-12-20T01:00:00Z",
  capacity: 28,
  attendee_count: 12,
} as Event;

export function renderEventCardLayoutFixture(theme: "light" | "dark") {
  const app = document.getElementById("app");
  const mount = document.getElementById("event-card-layout-mount");

  if (!app || !mount) {
    throw new Error("EventCard layout fixture mount element is missing.");
  }

  app.dataset.theme = theme;

  root ??= createRoot(mount);

  flushSync(() => {
    root!.render(
      <TimeFormatProvider>
        <div className="event-card-layout-fixture__grid">
          {Array.from({ length: 6 }, (_, index) =>
            index % 2 === 0 ? (
              <EventCard
                key={`loaded-${index}`}
                event={layoutEvent}
                isBooked={false}
                bookingHistoryStatus="ready"
                onBookingCreated={() => {}}
              />
            ) : (
              <EventCardSkeleton key={`skeleton-${index}`} />
            ),
          )}
        </div>
      </TimeFormatProvider>,
    );
  });
}
