import assert from 'node:assert/strict';

import {
  evaluateFullPipelineRanking,
  evaluateNegativeControl,
  summarizeFullPipelineRanking,
  summarizeNegativeControls,
} from './full-pipeline-metrics';
import { evaluateRanking } from './ranking-metrics';
import { evaluateRetrieval, summarizeRetrieval } from './retrieval-metrics';
import type { RankedEvent, RetrievalCase } from './retrieval-types';

const positiveCase: RetrievalCase = {
  id: 'full-pipeline-metric-test',
  category: 'self-test',
  query: 'test query',
  relevance: { 1: 3, 2: 2, 3: 1 },
};

const rankedIds = [3, 2, 1, 4];

const rankedEvents: RankedEvent[] = rankedIds.map((eventId, index) => ({
  eventId,
  combinedDistance: index / 10,
  eventDistance: index / 10,
  venueDistance: null,
  bestSource: 'event',
}));

const idResult = evaluateRanking(positiveCase, rankedIds);
const pipelineResult = evaluateFullPipelineRanking(positiveCase, rankedIds);
const retrievalResult = evaluateRetrieval(positiveCase, rankedEvents);

assert.deepEqual(pipelineResult, idResult);
assert.deepEqual(retrievalResult, idResult);
assert.equal(idResult.relevantCount, 2);
assert.equal(idResult.metrics.recallAt1, 0);
assert.equal(idResult.metrics.recallAt3, 1);
assert.equal(idResult.metrics.precisionAt3, 2 / 3);
assert.equal(idResult.metrics.reciprocalRank, 0.5);

const idealResult = evaluateFullPipelineRanking(positiveCase, [1, 2, 3, 4]);
assert.equal(idealResult.metrics.reciprocalRank, 1);
assert.equal(idealResult.metrics.ndcgAt5, 1);

const negativeCase: RetrievalCase = {
  id: 'negative-control',
  category: 'negative-control',
  query: 'unrelated query',
  relevance: {},
};

const negativeRanking = evaluateFullPipelineRanking(negativeCase, [1, 2]);
assert.equal(negativeRanking.relevantCount, 0);
assert.equal(negativeRanking.metrics.recallAt8, null);
assert.equal(negativeRanking.metrics.reciprocalRank, null);
assert.equal(negativeRanking.metrics.ndcgAt8, null);

const rejected = evaluateNegativeControl([]);
const falsePositive = evaluateNegativeControl([1, 2]);

assert.equal(rejected.correctRejection, true);
assert.equal(rejected.falsePositive, false);
assert.equal(falsePositive.correctRejection, false);
assert.equal(falsePositive.falsePositive, true);
assert.equal(falsePositive.returnedEventCount, 2);

const negativeSummary = summarizeNegativeControls([rejected, falsePositive]);
assert.equal(negativeSummary.correctRejectionRate, 0.5);
assert.equal(negativeSummary.falsePositiveRate, 0.5);
assert.equal(negativeSummary.averageReturnedEventCount, 1);
assert.equal(negativeSummary.evaluatedCount, 2);

assert.equal(
  summarizeNegativeControls([]).correctRejectionRate,
  null,
);

assert.deepEqual(
  summarizeFullPipelineRanking([idResult]),
  summarizeRetrieval([retrievalResult]),
);

console.log('PASS shared ID-based ranking metrics');
console.log('PASS full-pipeline and vector evaluator metric parity');
console.log('PASS graded relevance and binary relevance threshold');
console.log('PASS Recall@K, Precision@K, MRR, and nDCG');
console.log('PASS negative-control rejection and false-positive metrics');
console.log('PASS empty negative-control summaries');
console.log('PASS aggregate metric parity');

console.log('\nAll full-pipeline metric self-tests passed.');
