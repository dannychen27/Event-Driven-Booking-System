import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { eventCardFixture } from "../../fixtures/events/eventFixtures";
import EventCard from "../../../../3. frontend/src/components/cards/EventCard";
import EventCardSkeleton from "../../../../3. frontend/src/components/ui/skeletons/EventCardSkeleton";

function getDirectMetadataRows(card: Element) {
  return Array.from(card.children).filter((child) =>
    child.classList.contains("card-metadata-label"),
  );
}

describe("EventCardSkeleton", () => {
  describe("Rendering", () => {
    it("renders the event image and title placeholders", () => {
      const { container } = render(<EventCardSkeleton />);

      const card = container.querySelector(".event-card-skeleton");

      expect(card).toBeInTheDocument();
      expect(
        card?.querySelector(".event-card__image-wrapper"),
      ).toBeInTheDocument();
      expect(
        card?.querySelector(".event-card-skeleton__image"),
      ).toBeInTheDocument();
      expect(
        card?.querySelector(".event-card-header h2"),
      ).toBeInTheDocument();
    });

    it("reserves representative space for a multi-line description", () => {
      const { container } = render(<EventCardSkeleton />);

      expect(
        container.querySelectorAll(
          ".event-card-skeleton__description .skeleton",
        ),
      ).toHaveLength(10);
    });

    it("matches the loaded card's metadata hierarchy", () => {
      const loaded = render(
        <EventCard
          event={eventCardFixture}
          isBooked={false}
          bookingHistoryStatus="ready"
          onBookingCreated={() => {}}
        />,
      );

      const skeleton = render(<EventCardSkeleton />);

      const loadedCard = loaded.container.querySelector(".event-card");
      const skeletonCard = skeleton.container.querySelector(".event-card");

      expect(loadedCard).not.toBeNull();
      expect(skeletonCard).not.toBeNull();

      const loadedDetails = loadedCard?.querySelector(".event-card-details");
      const skeletonDetails = skeletonCard?.querySelector(".event-card-details");

      expect(loadedDetails?.children).toHaveLength(2);
      expect(skeletonDetails?.children).toHaveLength(2);

      expect(getDirectMetadataRows(loadedCard!)).toHaveLength(2);
      expect(getDirectMetadataRows(skeletonCard!)).toHaveLength(2);

      expect(
        skeletonCard?.querySelector(".event-card-skeleton__date"),
      ).toBeInTheDocument();

      expect(
        skeletonCard?.querySelector(".event-card-skeleton__attendance"),
      ).toBeInTheDocument();
    });

    it("preserves the order of date, attendance, and booking sections", () => {
      const { container } = render(<EventCardSkeleton />);

      const card = container.querySelector(".event-card-skeleton");
      const children = Array.from(card!.children);

      const detailsIndex = children.findIndex((child) =>
        child.classList.contains("event-card-details"),
      );

      const dateIndex = children.findIndex((child) =>
        child.classList.contains("event-card-skeleton__date"),
      );

      const attendanceIndex = children.findIndex((child) =>
        child.classList.contains("event-card-skeleton__attendance"),
      );

      const actionIndex = children.findIndex((child) =>
        child.classList.contains("event-card-skeleton__action"),
      );

      expect(detailsIndex).toBeGreaterThan(-1);
      expect(dateIndex).toBeGreaterThan(detailsIndex);
      expect(attendanceIndex).toBeGreaterThan(dateIndex);
      expect(actionIndex).toBeGreaterThan(attendanceIndex);
    });

    it("renders a booking action placeholder without assuming booked status", () => {
      const { container } = render(<EventCardSkeleton />);

      expect(
        container.querySelector(".event-card-skeleton__action"),
      ).toBeInTheDocument();

      expect(
        container.querySelector(".event-card-skeleton__booked-badge"),
      ).not.toBeInTheDocument();
    });
  });

  describe("Accessibility", () => {
    it("hides all decorative placeholders from assistive technology", () => {
      const { container } = render(<EventCardSkeleton />);

      container.querySelectorAll(".skeleton").forEach((element) => {
        expect(element).toHaveAttribute("aria-hidden", "true");
      });
    });
  });
});
