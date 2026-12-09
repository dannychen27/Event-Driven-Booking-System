import {
  Controller,
  Get,
  HttpException,
  NotFoundException,
} from '@nestjs/common';
import { HttpAdapterHost } from '@nestjs/core';
import { Test } from '@nestjs/testing';
import type { Server } from 'node:http';
import request from 'supertest';

import { GlobalExceptionFilter } from '../../../4. backend/src/observability/global-exception.filter';
import { RequestContextService } from '../../../4. backend/src/observability/request-context.service';
import { StructuredLogger } from '../../../4. backend/src/observability/structured-logger';

@Controller('exception-test')
class ExceptionTestController {
  @Get('sensitive-500')
  throwSensitive500(): never {
    throw new HttpException(
      'SQL connection failed: postgres://admin:' + 'secret@internal-db',
      500,
    );
  }

  @Get('sensitive-503')
  throwSensitive503(): never {
    throw new HttpException(
      'Internal service configuration: API_KEY=super-secret',
      503,
    );
  }

  @Get('unexpected')
  throwUnexpectedError(): never {
    throw new Error('Database password: extremely-sensitive-value');
  }

  @Get('not-found')
  throwNotFound(): never {
    throw new NotFoundException('Requested event was not found');
  }
}

describe('GlobalExceptionFilter (HTTP)', () => {
  let app: Awaited<ReturnType<typeof createTestApplication>>;

  const getHttpServer = (): Server => {
    const server: unknown = app.getHttpServer();
    return server as Server;
  };
  let logger: StructuredLogger;
  let loggerErrorMock: jest.Mock<
    ReturnType<StructuredLogger['error']>,
    Parameters<StructuredLogger['error']>
  >;

  async function createTestApplication() {
    const moduleRef = await Test.createTestingModule({
      controllers: [ExceptionTestController],
    }).compile();

    const application = moduleRef.createNestApplication();
    application.useLogger(false);

    loggerErrorMock = jest.fn<
      ReturnType<StructuredLogger['error']>,
      Parameters<StructuredLogger['error']>
    >();
    logger = {
      error: loggerErrorMock,
    } as unknown as StructuredLogger;

    application.useGlobalFilters(
      new GlobalExceptionFilter(
        application.get(HttpAdapterHost),
        logger,
        new RequestContextService(),
      ),
    );

    await application.init();
    return application;
  }

  beforeAll(async () => {
    app = await createTestApplication();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it.each([
    ['/exception-test/sensitive-500', 500, 'postgres://admin:' + 'secret@internal-db'],
    ['/exception-test/sensitive-503', 503, 'API_KEY=super-secret'],
    ['/exception-test/unexpected', 500, 'extremely-sensitive-value'],
  ])(
    'sanitizes the HTTP response for %s with status %i',
    async (path, statusCode, sensitiveValue) => {
      const response = await request(getHttpServer()).get(path);

      expect(response.status).toBe(statusCode);
      expect(response.body).toEqual({
        statusCode,
        message: 'Internal server error',
      });
      expect(JSON.stringify(response.body)).not.toContain(sensitiveValue);
      expect(loggerErrorMock).toHaveBeenCalled();
    },
  );

  it('preserves expected 404 responses', async () => {
    const response = await request(getHttpServer()).get(
      '/exception-test/not-found',
    );

    expect(response.status).toBe(404);
    expect(response.body).toEqual({
      statusCode: 404,
      error: 'Not Found',
      message: 'Requested event was not found',
    });
    expect(loggerErrorMock).not.toHaveBeenCalled();
  });
});
