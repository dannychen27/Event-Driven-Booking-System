import { evaluateRanking, summarizeRanking } from './ranking-metrics';
import type { RankingEvaluation } from './ranking-metrics';
import type { RetrievalCase } from './retrieval-types';

export type NegativeControlEvaluation = {
  correctRejection: boolean;
  falsePositive: boolean;
  returnedEventCount: number;
};

export function evaluateFullPipelineRanking(
  testCase: RetrievalCase,
  returnedEventIds: number[],
): RankingEvaluation {
  return evaluateRanking(testCase, returnedEventIds);
}

export function evaluateNegativeControl(
  returnedEventIds: number[],
): NegativeControlEvaluation {
  const returnedEventCount = returnedEventIds.length;
  const correctRejection = returnedEventCount === 0;

  return {
    correctRejection,
    falsePositive: !correctRejection,
    returnedEventCount,
  };
}

export function summarizeFullPipelineRanking(results: RankingEvaluation[]) {
  return summarizeRanking(results);
}

export function summarizeNegativeControls(
  results: NegativeControlEvaluation[],
) {
  if (results.length === 0) {
    return {
      correctRejectionRate: null,
      falsePositiveRate: null,
      averageReturnedEventCount: null,
      evaluatedCount: 0,
    };
  }

  const correctRejections = results.filter(
    (result) => result.correctRejection,
  ).length;

  return {
    correctRejectionRate: correctRejections / results.length,
    falsePositiveRate: 1 - correctRejections / results.length,
    averageReturnedEventCount:
      results.reduce((sum, result) => sum + result.returnedEventCount, 0) /
      results.length,
    evaluatedCount: results.length,
  };
}
