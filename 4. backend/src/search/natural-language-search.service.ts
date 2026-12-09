import {
  Injectable,
  Logger,
  ServiceUnavailableException,
  BadGatewayException,
} from '@nestjs/common';
import { EventsService } from '../events/events.service';
import { NaturalLanguageSearchGraph } from './natural-language-search.graph';

import { SearchFilters } from '../types/search/natural-language-search.types';
import {
  NaturalLanguageSearchRequest,
  NaturalLanguageSearchResponse,
} from '../types/search/natural-language-search-request.types';

import { validateSearchFilters } from './natural-language-search';
import { validateNaturalLanguageSearchRequest } from './natural-language-search-request.validation';
import { reconcileDateFilter } from './natural-language-search-filter-reconciler';
import { reconcileTimeFilter } from './natural-language-search-time-reconciler';
import { GeminiEventSearchInterpreter } from '../events/search/gemini-event-search-interpreter';
import { GeminiEventRanker } from '../events/search/gemini-event-ranker';
import { InvalidGeminiSearchPlanError } from '../events/search/InvalidGeminiSearchPlanError';

@Injectable()
export class NaturalLanguageSearchService {
  private readonly logger = new Logger(NaturalLanguageSearchService.name);
  private readonly searchGraph: NaturalLanguageSearchGraph;

  constructor(
    private readonly eventsService: EventsService,
    private readonly interpreter: GeminiEventSearchInterpreter,
    private readonly ranker: GeminiEventRanker,
  ) {
    this.searchGraph = new NaturalLanguageSearchGraph(
      eventsService,
      interpreter,
      ranker,
    );
  }

  async search(input: unknown) {
    const filters: SearchFilters = validateSearchFilters(input);
    return this.eventsService.searchEvents(filters);
  }

  async searchNaturalLanguage(
    input: unknown,
  ): Promise<NaturalLanguageSearchResponse> {
    const request: NaturalLanguageSearchRequest =
      validateNaturalLanguageSearchRequest(input);

    try {
      return await this.searchGraph.run(request);
    } catch (error: unknown) {
      if (error instanceof InvalidGeminiSearchPlanError) {
        this.logger.error(
          {
            event: 'gemini.search_plan.invalid',
            errorName: error.name,
            errorMessage: error.message,
          },
          error.stack,
        );

        throw new BadGatewayException(
          'I couldn’t interpret that search correctly. Please try rephrasing your request.',
        );
      }

      if (
        error instanceof Error &&
        error.message === 'Gemini API key is required'
      ) {
        throw new ServiceUnavailableException(
          'AI search is temporarily unavailable. Please try again later.',
        );
      }

      if (error instanceof Error && error.name === 'AbortError') {
        throw new ServiceUnavailableException(
          'AI search is temporarily unavailable. Please try again later.',
        );
      }

      if (
        typeof error === 'object' &&
        error !== null &&
        'status' in error &&
        (error.status === 503 || error.status === 504)
      ) {
        throw new ServiceUnavailableException(
          'AI search is temporarily unavailable. Please try again later.',
        );
      }

      throw error;
    }
  }

  async searchWithKeyword(input: unknown) {
    const request = validateNaturalLanguageSearchRequest(input);

    const dateResult = reconcileDateFilter({
      selection: request.filters?.date,
    });

    const timeResult = reconcileTimeFilter({
      selection: request.filters?.time,
    });

    return this.eventsService.searchEvents({
      keyword: request.query,
      ...dateResult.filters,
      timeIntervals: timeResult.intervals,
    });
  }
}
