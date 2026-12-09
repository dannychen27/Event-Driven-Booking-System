import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import type { Server } from 'node:http';
import request from 'supertest';

import { AppModule } from '../../../4. backend/src/app.module';
import { BookingsService } from '../../../4. backend/src/bookings/bookings.service';
import { DatabaseService } from '../../../4. backend/src/database/database.service';
import { EventsService } from '../../../4. backend/src/events/events.service';
import { NaturalLanguageSearchService } from '../../../4. backend/src/search/natural-language-search.service';

describe('Application rate limiting (HTTP)', () => {
  let app: INestApplication;

  const getHttpServer = (): Server => {
    const server: unknown = app.getHttpServer();
    return server as Server;
  };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(DatabaseService)
      .useValue({
        query: jest.fn().mockResolvedValue({ rows: [] }),
        transaction: jest.fn(),
      })
      .overrideProvider(EventsService)
      .useValue({})
      .overrideProvider(NaturalLanguageSearchService)
      .useValue({
        searchNaturalLanguage: jest.fn().mockResolvedValue({ events: [] }),
      })
      .overrideProvider(BookingsService)
      .useValue({
        createBooking: jest.fn().mockResolvedValue({ ok: true }),
        confirmHold: jest.fn().mockResolvedValue({ ok: true }),
        cancelHold: jest.fn().mockResolvedValue({ ok: true }),
        cancelBooking: jest.fn().mockResolvedValue({ ok: true }),
      })
      .compile();

    app = moduleRef.createNestApplication();
    app.useLogger(false);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('enforces the configured natural-language search limit of 5 requests per minute', async () => {
    for (let i = 0; i < 5; i += 1) {
      const response = await request(getHttpServer())
        .post('/events/natural-language-search')
        .send({ query: 'coffee events' });

      expect(response.status).toBe(201);
    }

    const blocked = await request(getHttpServer())
      .post('/events/natural-language-search')
      .send({ query: 'coffee events' });

    expect(blocked.status).toBe(429);
  });

  it.each([
    ['booking creation', 'post', '/events/1/book', 201],
    ['hold confirmation', 'post', '/booking-holds/1/confirm', 201],
    ['hold deletion', 'delete', '/booking-holds/1', 200],
    ['booking cancellation', 'delete', '/bookings/1', 200],
  ] as const)(
    'enforces the configured booking-write limit of 10 requests per minute for %s',
    async (_label, method, path, expectedStatus) => {
      for (let i = 0; i < 10; i += 1) {
        const response = await request(getHttpServer())
          [method](path)
          .send({ user_id: 1 });

        expect(response.status).toBe(expectedStatus);
      }

      const blocked = await request(getHttpServer())
        [method](path)
        .send({ user_id: 1 });

      expect(blocked.status).toBe(429);
    },
  );
});
