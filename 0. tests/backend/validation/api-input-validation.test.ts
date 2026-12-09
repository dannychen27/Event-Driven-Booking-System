import { INestApplication } from '@nestjs/common';
import type { Server } from 'node:http';
import { Test } from '@nestjs/testing';
import request from 'supertest';

import { BookingsController } from '../../../4. backend/src/bookings/bookings.controller';
import { BookingsService } from '../../../4. backend/src/bookings/bookings.service';
import { EventsController } from '../../../4. backend/src/events/events.controller';
import { EventsService } from '../../../4. backend/src/events/events.service';
import { VenuesController } from '../../../4. backend/src/venues/venues.controller';
import { VenuesService } from '../../../4. backend/src/venues/venues.service';
import { NaturalLanguageSearchService } from '../../../4. backend/src/search/natural-language-search.service';
import { createAppValidationPipe } from '../../../4. backend/src/config/validation';

type HttpMethod = 'get' | 'post' | 'delete';

describe('API input validation (HTTP)', () => {
  let app: INestApplication;

  const bookingsService = {
    createBooking: jest.fn().mockResolvedValue({ success: true }),
    confirmHold: jest.fn().mockResolvedValue({ success: true }),
    cancelHold: jest.fn().mockResolvedValue({ success: true }),
    cancelBooking: jest.fn().mockResolvedValue({ success: true }),
    getBookingHistory: jest.fn().mockResolvedValue([]),
  };

  const eventsService = {
    getAllEvents: jest.fn().mockResolvedValue([]),
    getAvailability: jest.fn().mockResolvedValue({}),
    getEvent: jest.fn().mockResolvedValue({}),
  };

  const venuesService = {
    getAllVenues: jest.fn().mockResolvedValue([]),
    getVenue: jest.fn().mockResolvedValue({}),
  };

  const naturalLanguageSearchService = {
    searchWithKeyword: jest.fn().mockResolvedValue({ events: [] }),
    searchNaturalLanguage: jest.fn().mockResolvedValue({ events: [] }),
  };

  const routeCases: Array<{
    name: string;
    method: HttpMethod;
    path: string;
    service: jest.Mock;
    bodyRequired?: boolean;
    expectedArgs: unknown[];
  }> = [
    {
      name: 'booking creation event ID',
      method: 'post',
      path: '/events/42/book',
      service: bookingsService.createBooking,
      bodyRequired: true,
      expectedArgs: [7, 42, undefined],
    },
    {
      name: 'hold confirmation ID',
      method: 'post',
      path: '/booking-holds/42/confirm',
      service: bookingsService.confirmHold,
      bodyRequired: true,
      expectedArgs: [7, 42, undefined],
    },
    {
      name: 'hold cancellation ID',
      method: 'delete',
      path: '/booking-holds/42',
      service: bookingsService.cancelHold,
      bodyRequired: true,
      expectedArgs: [7, 42],
    },
    {
      name: 'booking cancellation ID',
      method: 'delete',
      path: '/bookings/42',
      service: bookingsService.cancelBooking,
      bodyRequired: true,
      expectedArgs: [7, 42],
    },
    {
      name: 'booking history user ID',
      method: 'get',
      path: '/users/42/bookings',
      service: bookingsService.getBookingHistory,
      expectedArgs: [42],
    },
    {
      name: 'event availability ID',
      method: 'get',
      path: '/events/42/availability',
      service: eventsService.getAvailability,
      expectedArgs: [42],
    },
    {
      name: 'event detail ID',
      method: 'get',
      path: '/events/42',
      service: eventsService.getEvent,
      expectedArgs: [42],
    },
    {
      name: 'venue detail ID',
      method: 'get',
      path: '/venues/42',
      service: venuesService.getVenue,
      expectedArgs: [42],
    },
  ];

  function getHttpServer(): Server {
    return app.getHttpServer() as Server;
  }

  async function send(
    method: HttpMethod,
    path: string,
    body?: unknown,
  ) {
    const server = getHttpServer();

    if (method === 'get') {
      const req = request(server).get(path);
      return body === undefined ? req : req.send(body as object);
    }

    if (method === 'post') {
      const req = request(server).post(path);
      return body === undefined ? req : req.send(body as object);
    }

    const req = request(server).delete(path);
    return body === undefined ? req : req.send(body as object);
  }

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [
        BookingsController,
        EventsController,
        VenuesController,
      ],
      providers: [
        { provide: BookingsService, useValue: bookingsService },
        { provide: EventsService, useValue: eventsService },
        { provide: VenuesService, useValue: venuesService },
        {
          provide: NaturalLanguageSearchService,
          useValue: naturalLanguageSearchService,
        },
      ],
    }).compile();

    app = moduleRef.createNestApplication<INestApplication>();
    app.useLogger(false);
    app.useGlobalPipes(createAppValidationPipe());
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('positive integer route IDs', () => {
    it.each(routeCases)(
      'accepts a valid ID for $name',
      async ({ method, path, service, bodyRequired, expectedArgs }) => {
        const response = await send(
          method,
          path,
          bodyRequired ? { user_id: 7 } : undefined,
        );

        expect(response.status).toBe(method === 'post' ? 201 : 200);
        expect(service).toHaveBeenCalledWith(...expectedArgs);
      },
    );

    it.each(['0', '-1', '1.5', 'abc', '9007199254740992'])(
      'rejects invalid route ID: %s',
      async (invalidId) => {
        for (const route of routeCases) {
          const path = route.path.replace('/42', `/${invalidId}`);
          const response = await send(
            route.method,
            path,
            route.bodyRequired ? { user_id: 7 } : undefined,
          );

          expect(response.status).toBe(400);
          expect(route.service).not.toHaveBeenCalled();
        }
      },
    );
  });

  describe('event search query parameter validation', () => {
    it('rejects repeated keyword query parameters', async () => {
      const response = await request(getHttpServer())
        .get('/events/search?keyword=coffee&keyword=careers');

      expect(response.status).toBe(400);
      expect(naturalLanguageSearchService.searchWithKeyword)
        .not.toHaveBeenCalled();
    });

    it('rejects repeated filters query parameters', async () => {
      const response = await request(getHttpServer())
        .get('/events/search?filters=%7B%7D&filters=%7B%7D');

      expect(response.status).toBe(400);
      expect(naturalLanguageSearchService.searchWithKeyword)
        .not.toHaveBeenCalled();
    });
  });

  describe('booking request body validation', () => {
    const bookingRoutes = routeCases.filter(
      (route) => route.bodyRequired,
    );

    const invalidBodies = [
      ['missing user_id', {}],
      ['zero user_id', { user_id: 0 }],
      ['negative user_id', { user_id: -1 }],
      ['decimal user_id', { user_id: 1.5 }],
      ['string user_id', { user_id: '7' }],
      ['null user_id', { user_id: null }],
      ['unexpected property', { user_id: 7, is_admin: true }],
    ] as const;

    it.each(bookingRoutes)(
      'accepts a valid body for $name',
      async ({ method, path, service, expectedArgs }) => {
        const response = await send(method, path, { user_id: 7 });

        expect(response.status).toBe(method === 'post' ? 201 : 200);
        expect(service).toHaveBeenCalledWith(...expectedArgs);
      },
    );

    it.each(bookingRoutes)(
      'rejects invalid bodies for $name',
      async ({ method, path, service }) => {
        for (const [, body] of invalidBodies) {
          const response = await send(method, path, body);

          expect(response.status)
            .toBe(400);

          expect(service).not.toHaveBeenCalled();
        }
      },
    );
  });
});
