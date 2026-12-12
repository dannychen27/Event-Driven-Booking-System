import { END, START, StateGraph, StateSchema } from '@langchain/langgraph';
import { Logger } from '@nestjs/common';
import { z } from 'zod';

import { EventWithAttendeeCount } from '../types/events/events.types';
import {
	NaturalLanguageSearchRequest,
	NaturalLanguageSearchResponse,
	SearchFilterConflict,
} from '../types/search/natural-language-search-request.types';
import {
	NaturalLanguageSearchPlan,
	SearchFilters,
} from '../types/search/natural-language-search.types';
import { EventsService } from '../events/events.service';
import { SemanticSearchService } from './semantic-search.service';
import { GeminiEventSearchInterpreter } from '../events/search/gemini-event-search-interpreter';
import { GeminiEventRanker } from '../events/search/gemini-event-ranker';
import { reconcileDateFilter } from './natural-language-search-filter-reconciler';
import { reconcileTimeFilter } from './natural-language-search-time-reconciler';
import { resolveRelativeDateRange } from './relative-date-range.resolver';

const SearchGraphState = new StateSchema({
	request: z.custom<NaturalLanguageSearchRequest>(),
	plan: z.custom<NaturalLanguageSearchPlan>().default({}),
	conflicts: z.array(z.custom<SearchFilterConflict>()).default([]),
	appliedFilters: z.custom<SearchFilters>().default({}),
	candidates: z.array(z.custom<EventWithAttendeeCount>()).default([]),
	response: z.custom<NaturalLanguageSearchResponse>().optional(),
});

const logger = new Logger('NaturalLanguageSearchGraph');

function buildNaturalLanguageSearchGraph(
	eventsService: EventsService,
	interpreter: GeminiEventSearchInterpreter,
	ranker: GeminiEventRanker,
	semanticSearchService: SemanticSearchService,
) {
	return new StateGraph(SearchGraphState)
		.addNode('interpret', async (state) => ({
			plan: state.request.query
				? await interpreter.interpret(state.request.query)
				: {},
		}))
		.addNode('reconcile', (state) => {
			const plan = state.plan;
			const aiDateRange = plan.relativeDate
				? resolveRelativeDateRange(plan.relativeDate, new Date())
				: {
						startAfter: plan.startAfter,
						startBefore: plan.startBefore,
					};

			const dateResult = reconcileDateFilter({
				aiRange: aiDateRange,
				selection: state.request.filters?.date,
				resolution: state.request.resolutions?.date,
			});

			const timeResult = reconcileTimeFilter({
				aiTimeOfDay: plan.timeOfDay,
				aiTimeRange: plan.timeRange,
				selection: state.request.filters?.time,
				resolution: state.request.resolutions?.time,
			});

			if (dateResult.conflict || timeResult.conflict) {
				return {
					conflicts: [
						...(dateResult.conflict ? [dateResult.conflict] : []),
						...(timeResult.conflict ? [timeResult.conflict] : []),
					],
				};
			}

			const appliedFilters: SearchFilters = {
				...dateResult.filters,
				includePastEvents: plan.includePastEvents ?? false,
				includeFutureEvents: plan.includeFutureEvents,
				timeIntervals: timeResult.intervals,
			};

			return {
				conflicts: [],
				appliedFilters,
			};
		})
		.addNode('clarify', (state) => ({
			response: {
				status: 'clarification_required' as const,
				conflicts: state.conflicts,
			},
		}))
		.addNode('retrieve', async (state) => {
			const intent = state.plan.intent?.trim();

			if (intent) {
				let eventIds: number[];

				try {
					eventIds = await semanticSearchService.searchCandidates(
						intent,
						state.appliedFilters,
					);
				} catch (error: unknown) {
					logger.warn({
						event: 'semantic_search.fallback',
						reason: 'retrieval_error',
						errorName: error instanceof Error ? error.name : 'UnknownError',
						errorMessage:
							error instanceof Error
								? error.message
								: 'Unknown semantic retrieval error',
					});

					return {
						candidates: await eventsService.searchEventCandidates(
							state.appliedFilters,
						),
					};
				}

				if (eventIds.length === 0) {
					logger.warn({
						event: 'semantic_search.fallback',
						reason: 'empty_candidates',
					});

					return {
						candidates: await eventsService.searchEventCandidates(
							state.appliedFilters,
						),
					};
				}

				return {
					candidates: await eventsService.getEventsByIds(eventIds),
				};
			}

			return {
				candidates: await eventsService.searchEventCandidates(
					state.appliedFilters,
				),
			};
		})
		.addNode('rank', async (state) => {
			const rankedIds = await ranker.rank(
				state.request.query ?? '',
				state.plan.intent ?? '',
				state.candidates,
			);

			const candidatesById = new Map(
				state.candidates.map((event) => [event.id, event]),
			);

			return {
				candidates: rankedIds
					.map((id) => candidatesById.get(id))
					.filter(
						(event): event is EventWithAttendeeCount => event !== undefined,
					),
			};
		})
		.addNode('finish', (state) => ({
			response: {
				status: 'success' as const,
				events: state.candidates,
				appliedFilters: state.appliedFilters,
			},
		}))
		.addEdge(START, 'interpret')
		.addEdge('interpret', 'reconcile')
		.addConditionalEdges(
			'reconcile',
			(state) => (state.conflicts.length > 0 ? 'clarify' : 'retrieve'),
			{
				clarify: 'clarify',
				retrieve: 'retrieve',
			},
		)
		.addEdge('clarify', END)
		.addConditionalEdges(
			'retrieve',
			(state) =>
				state.request.query &&
				state.plan.intent?.trim() &&
				state.candidates.length > 0
					? 'rank'
					: 'finish',
			{
				rank: 'rank',
				finish: 'finish',
			},
		)
		.addEdge('rank', 'finish')
		.addEdge('finish', END)
		.compile();
}

export class NaturalLanguageSearchGraph {
	private readonly graph: ReturnType<typeof buildNaturalLanguageSearchGraph>;

	constructor(
		eventsService: EventsService,
		interpreter: GeminiEventSearchInterpreter,
		ranker: GeminiEventRanker,
		semanticSearchService: SemanticSearchService,
	) {
		this.graph = buildNaturalLanguageSearchGraph(
			eventsService,
			interpreter,
			ranker,
			semanticSearchService,
		);
	}

	async run(
		request: NaturalLanguageSearchRequest,
	): Promise<NaturalLanguageSearchResponse> {
		const result = await this.graph.invoke({ request });

		if (!result.response) {
			throw new Error(
				'Natural-language search graph completed without a response',
			);
		}

		return result.response;
	}
}
