export const RATE_LIMITS = {
  global: {
    limit: 100,
    ttl: 60_000,
  },
  aiSearch: {
    limit: 5,
    ttl: 60_000,
  },
  bookingWrite: {
    limit: 10,
    ttl: 60_000,
  },
} as const;
