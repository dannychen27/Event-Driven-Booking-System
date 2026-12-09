import { EventEmitter } from 'node:events';
import type { NextFunction, Request, Response } from 'express';

import { RequestContextService } from '../../../4. backend/src/observability/request-context.service';
import { RequestIdMiddleware } from '../../../4. backend/src/observability/request-id.middleware';
import { StructuredLogger } from '../../../4. backend/src/observability/structured-logger';


const getGeneratedRequestId = (
    setHeaderMock: jest.Mock<
        ReturnType<Response['setHeader']>,
        Parameters<Response['setHeader']>
    >,
): string => {
    const call = setHeaderMock.mock.calls[0];

    if (!call || typeof call[1] !== 'string') {
        throw new Error('Expected response to receive a string request ID');
    }

    return call[1];
};

type RequestCompletionLog = {
    event: string;
    requestId: string;
    method: string;
    path: string;
    statusCode: number;
    durationMs: number;
};

describe('RequestIdMiddleware', () => {
    let middleware: RequestIdMiddleware;
    let requestContext: RequestContextService;
    let logger: StructuredLogger;
    let loggerLogMock: jest.Mock<
        void,
        [message: RequestCompletionLog]
    >;
    let request: Request;
    let requestGetMock: jest.Mock<
        ReturnType<Request['get']>,
        Parameters<Request['get']>
    >;
    let response: Response;
    let setHeaderMock: jest.Mock<
        ReturnType<Response['setHeader']>,
        Parameters<Response['setHeader']>
    >;
    let next: jest.MockedFunction<NextFunction>;

    let originalNodeEnv: string | undefined;

    beforeEach(() => {
        originalNodeEnv = process.env.NODE_ENV;
        requestContext = new RequestContextService();

        loggerLogMock = jest.fn<void, [message: RequestCompletionLog]>();
        logger = {
            log: loggerLogMock,
        } as unknown as StructuredLogger;

        middleware = new RequestIdMiddleware(requestContext, logger);

        requestGetMock = jest.fn<
            ReturnType<Request['get']>,
            Parameters<Request['get']>
        >().mockReturnValue(undefined);
        request = {
            get: requestGetMock,
            method: 'GET',
            path: '/events',
        } as unknown as Request;

        const responseEmitter = new EventEmitter();

        response = responseEmitter as unknown as Response;
        response.statusCode = 200;
        setHeaderMock = jest.fn<
            ReturnType<Response['setHeader']>,
            Parameters<Response['setHeader']>
        >();
        response.setHeader = setHeaderMock;

        next = jest.fn();
    });
    afterEach(() => {
        if (originalNodeEnv === undefined) {
            delete process.env.NODE_ENV;
        } else {
            process.env.NODE_ENV = originalNodeEnv;
        }
    });


    it('should preserve a valid incoming request ID', () => {
        requestGetMock.mockReturnValue('client-request-123');

        middleware.use(request, response, next);

        expect(setHeaderMock.mock.calls).toContainEqual([
            'X-Request-ID',
            'client-request-123',
        ]);
        expect(next).toHaveBeenCalledTimes(1);
    });

    it('should generate a UUID when the request ID is missing', () => {
        middleware.use(request, response, next);

        const requestId = getGeneratedRequestId(setHeaderMock);

        expect(requestId).toMatch(
            /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
        );
    });

    it('should generate a UUID when the incoming request ID is invalid', () => {
        requestGetMock.mockReturnValue('invalid request ID!');

        middleware.use(request, response, next);

        const requestId = getGeneratedRequestId(setHeaderMock);

        expect(requestId).not.toBe('invalid request ID!');
        expect(requestId).toMatch(
            /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
        );
    });

    it('should establish the request context before calling next', () => {
        requestGetMock.mockReturnValue('request-context-123');

        next.mockImplementation(() => {
            expect(requestContext.getRequestId()).toBe('request-context-123');
        });

        middleware.use(request, response, next);

        expect(next).toHaveBeenCalledTimes(1);
    });

    it('should suppress request completion logs in the test environment', () => {
        process.env.NODE_ENV = 'test';
        requestGetMock.mockReturnValue('request-test-123');

        middleware.use(request, response, next);
        response.emit('finish');

        expect(next).toHaveBeenCalledTimes(1);
        expect(setHeaderMock).toHaveBeenCalledWith(
            'X-Request-ID',
            'request-test-123',
        );
        expect(loggerLogMock).not.toHaveBeenCalled();
    });

    it('should log request completion with the response status and duration', () => {
        process.env.NODE_ENV = 'production';
        requestGetMock.mockReturnValue('request-completion-123');

        middleware.use(request, response, next);

        response.statusCode = 201;
        response.emit('finish');

        expect(loggerLogMock.mock.calls).toHaveLength(1);

        const completionLog = loggerLogMock.mock.calls[0]?.[0];

        expect(completionLog).toMatchObject({
            event: 'http.request.completed',
            requestId: 'request-completion-123',
            method: 'GET',
            path: '/events',
            statusCode: 201,
        });

        expect(completionLog?.durationMs).toEqual(expect.any(Number));
    });
});
