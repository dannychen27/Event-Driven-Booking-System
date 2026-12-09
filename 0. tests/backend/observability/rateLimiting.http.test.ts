import { Controller, Get } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { Test } from '@nestjs/testing';
import { Throttle, ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import type { Server } from 'node:http';
import request from 'supertest';

import { RATE_LIMITS } from '../../../4. backend/src/config/rate-limits';

@Controller('rate-limit-test')
class RateLimitTestController {
  @Get('limited')
  @Throttle({ default: { limit: 1, ttl: 60_000 } })
  limitedEndpoint() {
    return { ok: true };
  }

  @Get('ordinary')
  ordinaryEndpoint() {
    return { ok: true };
  }
}

describe('Rate limiting (HTTP)', () => {
  let app: Awaited<ReturnType<typeof createTestApplication>>;

  const getHttpServer = (): Server => {
    const server: unknown = app.getHttpServer();
    return server as Server;
  };

  async function createTestApplication() {
    const moduleRef = await Test.createTestingModule({
      imports: [ThrottlerModule.forRoot([{ ...RATE_LIMITS.global }])],
      controllers: [RateLimitTestController],
      providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }],
    }).compile();

    const application = moduleRef.createNestApplication();
    application.useLogger(false);
    await application.init();
    return application;
  }

  beforeAll(async () => {
    app = await createTestApplication();
  });

  afterAll(async () => {
    await app.close();
  });

  it('returns HTTP 429 when the endpoint-specific limit is exceeded', async () => {
    const first = await request(getHttpServer()).get(
      '/rate-limit-test/limited',
    );
    const second = await request(getHttpServer()).get(
      '/rate-limit-test/limited',
    );

    expect(first.status).toBe(200);
    expect(second.status).toBe(429);

    expect(first.headers["x-ratelimit-limit"]).toBe("1");
    expect(first.headers["x-ratelimit-remaining"]).toBe("0");

    const resetSeconds = Number(first.headers["x-ratelimit-reset"]);
    const retryAfterSeconds = Number(second.headers["retry-after"]);

    expect(Number.isInteger(resetSeconds)).toBe(true);
    expect(resetSeconds).toBeGreaterThan(0);
    expect(resetSeconds).toBeLessThanOrEqual(60);

    expect(Number.isInteger(retryAfterSeconds)).toBe(true);
    expect(retryAfterSeconds).toBeGreaterThan(0);
    expect(retryAfterSeconds).toBeLessThanOrEqual(60);
  });

  it('allows requests to a separate ordinary endpoint', async () => {
    const response = await request(getHttpServer()).get(
      '/rate-limit-test/ordinary',
    );

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ ok: true });
  });
});
