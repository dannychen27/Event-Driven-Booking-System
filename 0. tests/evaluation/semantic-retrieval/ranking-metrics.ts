import type { RelevanceGrade, RetrievalCase } from './retrieval-types';

const K_VALUES = [1, 3, 5, 8] as const;
const BINARY_RELEVANCE_THRESHOLD = 2;

export type RankingMetrics = {
  recallAt1: number | null;
  recallAt3: number | null;
  recallAt5: number | null;
  recallAt8: number | null;
  precisionAt1: number;
  precisionAt3: number;
  precisionAt5: number;
  precisionAt8: number;
  reciprocalRank: number | null;
  ndcgAt5: number | null;
  ndcgAt8: number | null;
};

export type RankingEvaluation = {
  relevantCount: number;
  metrics: RankingMetrics;
};

function gradeFor(testCase: RetrievalCase, eventId: number): RelevanceGrade {
  return testCase.relevance[eventId] ?? 0;
}

function isRelevant(grade: RelevanceGrade): boolean {
  return grade >= BINARY_RELEVANCE_THRESHOLD;
}

function discountedGain(grades: number[]): number {
  return grades.reduce(
    (sum, grade, index) =>
      sum + (Math.pow(2, grade) - 1) / Math.log2(index + 2),
    0,
  );
}

function recallAtK(
  testCase: RetrievalCase,
  rankedEventIds: number[],
  k: number,
  relevantCount: number,
): number | null {
  if (relevantCount === 0) return null;

  const retrievedRelevant = rankedEventIds
    .slice(0, k)
    .filter((id) => isRelevant(gradeFor(testCase, id))).length;

  return retrievedRelevant / relevantCount;
}

function precisionAtK(
  testCase: RetrievalCase,
  rankedEventIds: number[],
  k: number,
): number {
  return (
    rankedEventIds
      .slice(0, k)
      .filter((id) => isRelevant(gradeFor(testCase, id))).length / k
  );
}

function reciprocalRank(
  testCase: RetrievalCase,
  rankedEventIds: number[],
): number | null {
  const hasRelevantDocuments = Object.values(testCase.relevance).some(
    (grade) => isRelevant(grade as RelevanceGrade),
  );

  if (!hasRelevantDocuments) return null;

  const index = rankedEventIds.findIndex((id) =>
    isRelevant(gradeFor(testCase, id)),
  );

  return index === -1 ? 0 : 1 / (index + 1);
}

function ndcgAtK(
  testCase: RetrievalCase,
  rankedEventIds: number[],
  k: number,
): number | null {
  const allGrades = Object.values(testCase.relevance);
  if (!allGrades.some((grade) => isRelevant(grade as RelevanceGrade))) {
    return null;
  }

  const actualGrades = rankedEventIds
    .slice(0, k)
    .map((id) => gradeFor(testCase, id));

  const idealGrades = allGrades
    .filter((grade) => grade > 0)
    .sort((a, b) => b - a)
    .slice(0, k);

  const ideal = discountedGain(idealGrades);
  return ideal === 0 ? null : discountedGain(actualGrades) / ideal;
}

export function evaluateRanking(
  testCase: RetrievalCase,
  rankedEventIds: number[],
): RankingEvaluation {
  const relevantCount = Object.values(testCase.relevance).filter(
    (grade) => grade >= BINARY_RELEVANCE_THRESHOLD,
  ).length;

  return {
    relevantCount,
    metrics: {
      recallAt1: recallAtK(testCase, rankedEventIds, 1, relevantCount),
      recallAt3: recallAtK(testCase, rankedEventIds, 3, relevantCount),
      recallAt5: recallAtK(testCase, rankedEventIds, 5, relevantCount),
      recallAt8: recallAtK(testCase, rankedEventIds, 8, relevantCount),
      precisionAt1: precisionAtK(testCase, rankedEventIds, 1),
      precisionAt3: precisionAtK(testCase, rankedEventIds, 3),
      precisionAt5: precisionAtK(testCase, rankedEventIds, 5),
      precisionAt8: precisionAtK(testCase, rankedEventIds, 8),
      reciprocalRank: reciprocalRank(testCase, rankedEventIds),
      ndcgAt5: ndcgAtK(testCase, rankedEventIds, 5),
      ndcgAt8: ndcgAtK(testCase, rankedEventIds, 8),
    },
  };
}

export function summarizeRanking(results: RankingEvaluation[]) {
  const average = (values: Array<number | null>): number | null => {
    const valid = values.filter(
      (value): value is number => value !== null,
    );

    return valid.length
      ? valid.reduce((sum, value) => sum + value, 0) / valid.length
      : null;
  };

  const metricNames = [
    'recallAt1',
    'recallAt3',
    'recallAt5',
    'recallAt8',
    'precisionAt1',
    'precisionAt3',
    'precisionAt5',
    'precisionAt8',
    'reciprocalRank',
    'ndcgAt5',
    'ndcgAt8',
  ] as const;

  return Object.fromEntries(
    metricNames.map((name) => [
      name,
      average(results.map((result) => result.metrics[name])),
    ]),
  );
}

export const RANKING_K_VALUES = K_VALUES;
