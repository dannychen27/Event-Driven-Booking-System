import { ArgumentsHost, HttpException } from '@nestjs/common';
import { BaseExceptionFilter, HttpAdapterHost } from '@nestjs/core';

import { GlobalExceptionFilter } from '../../../4. backend/src/observability/global-exception.filter';
import { RequestContextService } from '../../../4. backend/src/observability/request-context.service';
import { StructuredLogger } from '../../../4. backend/src/observability/structured-logger';

type ErrorLogPayload = {
    event: string;
    requestId: string | undefined;
    method: string;
    path: string;
    statusCode: number;
    errorName: string;
    stack?: string;
};

describe('GlobalExceptionFilter', () => {
    let filter: GlobalExceptionFilter;
    let logger: StructuredLogger;
    let loggerErrorMock: jest.Mock<void, [ErrorLogPayload]>;
    let caughtException: unknown;
    let requestContext: RequestContextService;
    let baseCatchSpy: jest.SpyInstance<
        void,
        [exception: unknown, host: ArgumentsHost]
    >;

    const request = {
        method: 'GET',
        path: '/events/123',
    };

    const host = {
        switchToHttp: () => ({
            getRequest: () => request,
        }),
    } as unknown as ArgumentsHost;

    beforeEach(() => {
        loggerErrorMock = jest.fn<void, [ErrorLogPayload]>();
        logger = {
            error: loggerErrorMock,
        } as unknown as StructuredLogger;

        requestContext = new RequestContextService();

        const adapterHost = {
            httpAdapter: {},
        } as HttpAdapterHost;

        filter = new GlobalExceptionFilter(
            adapterHost,
            logger,
            requestContext,
        );

        caughtException = undefined;

        baseCatchSpy = jest
            .spyOn(BaseExceptionFilter.prototype, 'catch')
            .mockImplementation((exception: unknown) => {
                caughtException = exception;
            });
    });

    afterEach(() => {
        jest.restoreAllMocks();
    });

    const expectInternalServerError = () => {
        expect(caughtException).toBeInstanceOf(HttpException);

        if (!(caughtException instanceof HttpException)) {
            throw new Error(
                'Expected BaseExceptionFilter to receive an HttpException',
            );
        }

        expect(caughtException.getStatus()).toBe(500);
    };

    it.each([400, 403, 404, 409])(
        'should not log expected HTTP %i exceptions',
        (statusCode) => {
            const exception = new HttpException(
                'Expected client error',
                statusCode,
            );

            filter.catch(exception, host);

            expect(loggerErrorMock).not.toHaveBeenCalled();
            expect(baseCatchSpy.mock.calls).toContainEqual([exception, host]);
        },
    );

    it('should log HTTP 5xx exceptions with request context', () => {
        requestContext.run('request-500', () => {
            const exception = new HttpException(
                'Internal server error',
                500,
            );

            filter.catch(exception, host);

            expect(loggerErrorMock).toHaveBeenCalledWith(
                expect.objectContaining({
                    event: 'http.request.failed',
                    requestId: 'request-500',
                    method: 'GET',
                    path: '/events/123',
                    statusCode: 500,
                    errorName: 'HttpException',
                }),
            );
            expect(loggerErrorMock.mock.calls[0]?.[0].stack).toEqual(
                expect.any(String),
            );

            expect(baseCatchSpy.mock.calls).toContainEqual([
                expect.objectContaining({
                    message: 'Internal server error',
                }),
                host,
            ]);
            expectInternalServerError();
        });
    });

    it('should log unexpected errors with their stack trace', () => {
        requestContext.run('request-unexpected-error', () => {
            const exception = new Error('Unexpected failure');

            filter.catch(exception, host);

            expect(loggerErrorMock).toHaveBeenCalledWith(
                expect.objectContaining({
                    event: 'http.request.failed',
                    requestId: 'request-unexpected-error',
                    method: 'GET',
                    path: '/events/123',
                    statusCode: 500,
                    errorName: 'Error',
                    stack: exception.stack,
                }),
            );

            expect(baseCatchSpy.mock.calls).toContainEqual([
                expect.objectContaining({
                    message: 'Internal server error',
                }),
                host,
            ]);
            expectInternalServerError();
        });
    });

    it('should handle non-Error thrown values safely', () => {
        requestContext.run('request-unknown-error', () => {
            filter.catch('unexpected thrown value', host);

            expect(loggerErrorMock).toHaveBeenCalledWith(
                expect.objectContaining({
                    event: 'http.request.failed',
                    requestId: 'request-unknown-error',
                    method: 'GET',
                    path: '/events/123',
                    statusCode: 500,
                    errorName: 'UnknownError',
                    stack: undefined,
                }),
            );

            expect(baseCatchSpy.mock.calls).toContainEqual([
                expect.objectContaining({
                    message: 'Internal server error',
                }),
                host,
            ]);
            expectInternalServerError();
        });
    });
});
