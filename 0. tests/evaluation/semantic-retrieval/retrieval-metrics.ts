import { evaluateRanking, summarizeRanking } from './ranking-metrics';
import type { RankedEvent, RetrievalCase } from './retrieval-types';

export function evaluateRetrieval(
  testCase: RetrievalCase,
  ranked: RankedEvent[],
) {
  return evaluateRanking(
    testCase,
    ranked.map((item) => item.eventId),
  );
}

export function summarizeRetrieval(
  results: ReturnType<typeof evaluateRetrieval>[],
) {
  return summarizeRanking(results);
}

export { RANKING_K_VALUES as RETRIEVAL_K_VALUES } from './ranking-metrics';
