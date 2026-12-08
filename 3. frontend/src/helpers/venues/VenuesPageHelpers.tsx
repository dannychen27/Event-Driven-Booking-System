import type { Venue } from "../../types/venues/Venue.ts";
import VenueCard from "../../components/cards/VenueCard.tsx";
import EmptyState from "../../components/ui/EmptyState.tsx";

export interface VenueFilterCriteria {
    keyword: string;
    venueType: string;
    location: string;
}

export function getVenueTypes(venues: Venue[]): string[] {
    return [...new Set(
        venues
            .map((venue) => venue.venue_type?.trim())
            .filter((type): type is string => Boolean(type)),
    )].sort((a, b) => a.localeCompare(b));
}

export function filterVenues(
    venues: Venue[],
    filters: VenueFilterCriteria,
): Venue[] {
    const keyword = filters.keyword.trim().toLocaleLowerCase();
    const location = filters.location.trim().toLocaleLowerCase();

    return venues.filter((venue) => {
        const matchesKeyword = !keyword || [
            venue.name,
            venue.description ?? "",
            venue.address,
            venue.venue_type ?? "",
        ].some((value) => value.toLocaleLowerCase().includes(keyword));

        const matchesType = !filters.venueType
            || venue.venue_type?.trim() === filters.venueType;

        const matchesLocation = !location
            || venue.address.toLocaleLowerCase().includes(location);

        return matchesKeyword && matchesType && matchesLocation;
    });
}

export function displayNoVenues() {
    return (
        <EmptyState
            variant="venues"
            title="No venues to explore yet"
            description="There are no venues available right now. Check back soon for new places to discover."
        />
    );
}

export function displayAllVenues(venues: Venue[]) {
    return venues.map((venue) => (
        <VenueCard key={venue.id} venue={venue}/>
    ));
}
