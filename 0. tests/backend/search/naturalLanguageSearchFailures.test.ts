import {
    Logger,
    ServiceUnavailableException,
    BadGatewayException,
} from '@nestjs/common';
import { ApiError } from '@google/genai';

import { NATURAL_LANGUAGE_SEARCH_CANDIDATES_FIXTURE } from "../fixtures/shared/sharedTestFixtures";
import { EventsService } from '../../../4. backend/src/events/events.service';
import { GeminiEventRanker } from '../../../4. backend/src/events/search/gemini-event-ranker';
import { GeminiEventSearchInterpreter } from '../../../4. backend/src/events/search/gemini-event-search-interpreter';
import { NaturalLanguageSearchService } from '../../../4. backend/src/search/natural-language-search.service';
import type { SemanticSearchService } from '../../../4. backend/src/search/semantic-search.service';
import { InvalidGeminiSearchPlanError } from "../../../4. backend/src/events/search/InvalidGeminiSearchPlanError";


describe("NaturalLanguageSearchService", () => {
    let service: NaturalLanguageSearchService;
    let eventsService: {
        searchEvents: jest.Mock;
        searchEventCandidates: jest.Mock;
        getEventsByIds: jest.Mock;
    };
    let interpreter: {
        interpret: jest.Mock;
    };
    let ranker: {
        rank: jest.Mock;
    };
    let semanticSearchService: {
        searchCandidates: jest.Mock;
    };

    const candidates = NATURAL_LANGUAGE_SEARCH_CANDIDATES_FIXTURE;

    beforeEach(() => {
        eventsService = {
            searchEvents: jest.fn().mockResolvedValue([]),
            searchEventCandidates: jest.fn().mockResolvedValue(candidates),
            getEventsByIds: jest.fn().mockResolvedValue(candidates),
        };

        interpreter = {
            interpret: jest.fn().mockResolvedValue({
                intent: 'relaxing outdoor activities',
            }),
        };

        ranker = {
            rank: jest.fn().mockResolvedValue([2, 1]),
        };

        semanticSearchService = {
            searchCandidates: jest.fn().mockResolvedValue(
                candidates.map((candidate) => candidate.id),
            ),
        };

        service = new NaturalLanguageSearchService(
            eventsService as unknown as EventsService,
            interpreter as unknown as GeminiEventSearchInterpreter,
            ranker as unknown as GeminiEventRanker,
            semanticSearchService as unknown as SemanticSearchService,
        );
    });

    afterEach(() => {
        jest.restoreAllMocks();
    });

    it('maps interpreter service-unavailable errors to ServiceUnavailableException', async () => {
        interpreter.interpret.mockRejectedValueOnce(
            new ApiError({ message: 'Gemini temporarily unavailable', status: 503 }),
        );

        await expect(service.searchNaturalLanguage({ query: 'Find coffee events' }))
            .rejects.toThrow(ServiceUnavailableException);

        expect(eventsService.searchEventCandidates).not.toHaveBeenCalled();
        expect(ranker.rank).not.toHaveBeenCalled();
    });

    it('maps ranker service-unavailable errors to ServiceUnavailableException', async () => {
        ranker.rank.mockRejectedValueOnce(
            new ApiError({ message: 'Gemini temporarily unavailable', status: 503 }),
        );

        await expect(service.searchNaturalLanguage({ query: 'Find coffee events' }))
            .rejects.toThrow(ServiceUnavailableException);
    });

    it('maps a missing Gemini API key during interpretation to ServiceUnavailableException', async () => {
        interpreter.interpret.mockRejectedValueOnce(
            new Error('Gemini API key is required'),
        );

        await expect(
            service.searchNaturalLanguage({ query: 'Find coffee events' }),
        ).rejects.toThrow(ServiceUnavailableException);

        expect(eventsService.searchEventCandidates).not.toHaveBeenCalled();
        expect(ranker.rank).not.toHaveBeenCalled();
    });

    it('maps a missing Gemini API key during ranking to ServiceUnavailableException', async () => {
        ranker.rank.mockRejectedValueOnce(
            new Error('Gemini API key is required'),
        );

        await expect(
            service.searchNaturalLanguage({ query: 'Find coffee events' }),
        ).rejects.toThrow(ServiceUnavailableException);

        expect(eventsService.getEventsByIds).toHaveBeenCalledWith(
            candidates.map((candidate) => candidate.id),
        );
    });

    it('returns a controlled unavailable error when Gemini interpretation times out', async () => {
        const timeoutError = new Error('The operation was aborted.');
        timeoutError.name = 'AbortError';
        interpreter.interpret.mockRejectedValueOnce(timeoutError);

        await expect(service.searchNaturalLanguage({ query: 'Find coffee events' }))
            .rejects.toThrow(ServiceUnavailableException);

        expect(eventsService.searchEventCandidates).not.toHaveBeenCalled();
        expect(ranker.rank).not.toHaveBeenCalled();
    });

    it('returns a controlled unavailable error when Gemini ranking times out', async () => {
        ranker.rank.mockRejectedValueOnce(
            Object.assign(new Error('The operation was aborted.'), {
                name: 'AbortError',
            }),
        );

        await expect(service.searchNaturalLanguage({ query: 'Find coffee events' }))
            .rejects.toThrow(ServiceUnavailableException);
    });

    it('returns a controlled unavailable error when Gemini returns 504', async () => {
        const deadlineError = new ApiError({
            message: 'Deadline expired before operation could complete.',
            status: 504,
        });

        interpreter.interpret.mockRejectedValueOnce(deadlineError);

        await expect(service.searchNaturalLanguage({ query: 'Find coffee events' }))
            .rejects.toThrow(ServiceUnavailableException);

        expect(eventsService.searchEventCandidates).not.toHaveBeenCalled();
        expect(ranker.rank).not.toHaveBeenCalled();
    });

    it('maps invalid Gemini search plans to BadGatewayException', async () => {
        const loggerErrorSpy = jest
            .spyOn(Logger.prototype, 'error')
            .mockImplementation(() => {});

        interpreter.interpret.mockRejectedValueOnce(
            new InvalidGeminiSearchPlanError('Gemini returned an invalid search plan'),
        );

        await expect(
            service.searchNaturalLanguage({
                query: 'Find technology meetups in December',
            }),
        ).rejects.toThrow(BadGatewayException);

        expect(eventsService.searchEventCandidates).not.toHaveBeenCalled();
        expect(ranker.rank).not.toHaveBeenCalled();

        expect(loggerErrorSpy).toHaveBeenCalled();
        expect(loggerErrorSpy.mock.calls[0][0]).toEqual(
            expect.objectContaining({
                event: 'gemini.search_plan.invalid',
                errorName: 'InvalidGeminiSearchPlanError',
                errorMessage: 'Gemini returned an invalid search plan',
            }),
        );
    });
});
