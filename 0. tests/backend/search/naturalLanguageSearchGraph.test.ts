import { Logger } from "@nestjs/common";
import { EventsService } from "../../../4. backend/src/events/events.service";
import { GeminiEventRanker } from "../../../4. backend/src/events/search/gemini-event-ranker";
import { GeminiEventSearchInterpreter } from "../../../4. backend/src/events/search/gemini-event-search-interpreter";
import { NaturalLanguageSearchGraph } from "../../../4. backend/src/search/natural-language-search.graph";
import { SemanticSearchService } from "../../../4. backend/src/search/semantic-search.service";
import { NaturalLanguageSearchRequest } from "../../../4. backend/src/types/search/natural-language-search-request.types";

import {
  SEARCH_START_BOUNDARY,
  SEARCH_LATER_BOUNDARY,
} from "../fixtures/events/eventSearchFixtures";
import { NATURAL_LANGUAGE_SEARCH_CANDIDATES_FIXTURE } from "../fixtures/shared/sharedTestFixtures";

describe("NaturalLanguageSearchGraph", () => {
  let graph: NaturalLanguageSearchGraph;

  let eventsService: {
    searchEventCandidates: jest.Mock;
    getEventsByIds: jest.Mock;
  };

  let semanticSearchService: {
    searchCandidates: jest.Mock;
  };

  let interpreter: {
    interpret: jest.Mock;
  };

  let ranker: {
    rank: jest.Mock;
  };

  const candidates = NATURAL_LANGUAGE_SEARCH_CANDIDATES_FIXTURE;

  const createRequest = (request: Partial<NaturalLanguageSearchRequest>) =>
    request as NaturalLanguageSearchRequest;

  beforeEach(() => {
    eventsService = {
      searchEventCandidates: jest.fn().mockResolvedValue(candidates),
      getEventsByIds: jest.fn().mockResolvedValue(candidates),
    };

    semanticSearchService = {
      searchCandidates: jest.fn().mockResolvedValue([1, 2]),
    };

    interpreter = {
      interpret: jest.fn().mockResolvedValue({
        intent: "relaxing outdoor activities",
        startAfter: SEARCH_START_BOUNDARY,
        startBefore: SEARCH_LATER_BOUNDARY,
      }),
    };

    ranker = {
      rank: jest.fn().mockResolvedValue([2, 1]),
    };

    graph = new NaturalLanguageSearchGraph(
      eventsService as unknown as EventsService,
      interpreter as unknown as GeminiEventSearchInterpreter,
      ranker as unknown as GeminiEventRanker,
      semanticSearchService as unknown as SemanticSearchService,
    );
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  it("runs calendar-only searches without invoking the interpreter or ranker", async () => {
    const result = await graph.run(
      createRequest({
        filters: {
          date: {
            state: "selected",
            value: {
              startDate: "2026-11-08",
              endDate: "2026-11-08",
            },
          },
        },
      }),
    );

    expect(interpreter.interpret).not.toHaveBeenCalled();
    expect(eventsService.searchEventCandidates).toHaveBeenCalledTimes(1);
    expect(semanticSearchService.searchCandidates).not.toHaveBeenCalled();
    expect(eventsService.getEventsByIds).not.toHaveBeenCalled();
    expect(eventsService.searchEventCandidates).toHaveBeenCalledWith(
      expect.objectContaining({
        startAfter: "2026-11-08T05:00:00.000Z",
        startBefore: "2026-11-09T05:00:00.000Z",
      }),
    );
    expect(ranker.rank).not.toHaveBeenCalled();
    expect(result).toMatchObject({
      status: "success",
      events: candidates,
    });
  });

  it("stops before retrieval and ranking when date reconciliation finds a conflict", async () => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date("2026-11-09T17:00:00.000Z"));

    interpreter.interpret.mockResolvedValueOnce({
      intent: "outdoor activities",
      relativeDate: { kind: "NEXT_WEEK" },
    });

    const result = await graph.run(
      createRequest({
        query: "Find outdoor events next week",
        filters: {
          date: {
            state: "selected",
            value: {
              startDate: "2026-11-22",
              endDate: "2026-11-22",
            },
          },
        },
      }),
    );

    expect(result).toMatchObject({
      status: "clarification_required",
      conflicts: [
        {
          category: "date",
        },
      ],
    });

    expect(eventsService.searchEventCandidates).not.toHaveBeenCalled();
    expect(semanticSearchService.searchCandidates).not.toHaveBeenCalled();
    expect(eventsService.getEventsByIds).not.toHaveBeenCalled();
    expect(ranker.rank).not.toHaveBeenCalled();
  });

  it("retrieves candidates and returns them in ranking order", async () => {
    const query = "Find something relaxing outdoors";
    ranker.rank.mockResolvedValueOnce([2, 999, 1]);

    const result = await graph.run(createRequest({ query }));

    expect(interpreter.interpret).toHaveBeenCalledWith(query);
    expect(semanticSearchService.searchCandidates).toHaveBeenCalledWith(
      "relaxing outdoor activities",
      expect.any(Object),
    );
    expect(eventsService.searchEventCandidates).not.toHaveBeenCalled();
    expect(eventsService.getEventsByIds).toHaveBeenCalledWith([1, 2]);
    expect(ranker.rank).toHaveBeenCalledWith(
      query,
      "relaxing outdoor activities",
      candidates,
    );
    expect(result).toMatchObject({
      status: "success",
      events: [candidates[1], candidates[0]],
    });
  });

  it("skips ranking when the interpreted plan has no intent", async () => {
    interpreter.interpret.mockResolvedValueOnce({
      startAfter: SEARCH_START_BOUNDARY,
    });

    const result = await graph.run(
      createRequest({
        query: "Show me events after October 24",
      }),
    );

    expect(eventsService.searchEventCandidates).toHaveBeenCalled();
    expect(semanticSearchService.searchCandidates).not.toHaveBeenCalled();
    expect(eventsService.getEventsByIds).not.toHaveBeenCalled();
    expect(ranker.rank).not.toHaveBeenCalled();
    expect(result).toMatchObject({
      status: "success",
      events: candidates,
    });
  });

  it("falls back to legacy retrieval when semantic search returns no candidates", async () => {
    const warnSpy = jest.spyOn(Logger.prototype, "warn").mockImplementation();
    semanticSearchService.searchCandidates.mockResolvedValueOnce([]);

    const query = "Find relaxing outdoor activities";
    const result = await graph.run(createRequest({ query }));

    expect(semanticSearchService.searchCandidates).toHaveBeenCalledTimes(1);
    expect(eventsService.getEventsByIds).not.toHaveBeenCalled();
    expect(eventsService.searchEventCandidates).toHaveBeenCalledTimes(1);
    expect(ranker.rank).toHaveBeenCalledWith(
      query,
      "relaxing outdoor activities",
      candidates,
    );
    expect(result).toMatchObject({
      status: "success",
      events: [candidates[1], candidates[0]],
    });
    expect(warnSpy).toHaveBeenCalledWith({
      event: "semantic_search.fallback",
      reason: "empty_candidates",
    });
  });

  it("falls back to legacy retrieval when semantic search throws", async () => {
    const warnSpy = jest.spyOn(Logger.prototype, "warn").mockImplementation();
    semanticSearchService.searchCandidates.mockRejectedValueOnce(
      new Error("Semantic retrieval unavailable"),
    );

    const query = "Find outdoor events";
    const result = await graph.run(createRequest({ query }));

    expect(semanticSearchService.searchCandidates).toHaveBeenCalledTimes(1);
    expect(eventsService.getEventsByIds).not.toHaveBeenCalled();
    expect(eventsService.searchEventCandidates).toHaveBeenCalledTimes(1);
    expect(ranker.rank).toHaveBeenCalledWith(
      query,
      "relaxing outdoor activities",
      candidates,
    );
    expect(result).toMatchObject({
      status: "success",
      events: [candidates[1], candidates[0]],
    });
    expect(warnSpy).toHaveBeenCalledWith({
      event: "semantic_search.fallback",
      reason: "retrieval_error",
      errorName: "Error",
      errorMessage: "Semantic retrieval unavailable",
    });
  });

  it("propagates event hydration errors without ranking or falling back", async () => {
    const error = new Error("Event hydration unavailable");
    eventsService.getEventsByIds.mockRejectedValueOnce(error);

    await expect(
      graph.run(
        createRequest({
          query: "Find outdoor events",
        }),
      ),
    ).rejects.toBe(error);

    expect(semanticSearchService.searchCandidates).toHaveBeenCalledTimes(1);
    expect(eventsService.getEventsByIds).toHaveBeenCalledWith([1, 2]);
    expect(eventsService.searchEventCandidates).not.toHaveBeenCalled();
    expect(ranker.rank).not.toHaveBeenCalled();
  });

  it("propagates interpreter errors to the calling service", async () => {
    const error = new Error("Interpreter unavailable");
    interpreter.interpret.mockRejectedValueOnce(error);

    await expect(
      graph.run(
        createRequest({
          query: "Find outdoor events",
        }),
      ),
    ).rejects.toBe(error);

    expect(eventsService.searchEventCandidates).not.toHaveBeenCalled();
    expect(semanticSearchService.searchCandidates).not.toHaveBeenCalled();
    expect(eventsService.getEventsByIds).not.toHaveBeenCalled();
    expect(ranker.rank).not.toHaveBeenCalled();
  });
});
