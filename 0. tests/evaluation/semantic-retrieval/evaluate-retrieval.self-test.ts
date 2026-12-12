import assert from 'node:assert/strict';
import { evaluateRetrieval, summarizeRetrieval } from './retrieval-metrics';
import type { RankedEvent, RetrievalCase } from './retrieval-types';

const testCase: RetrievalCase = {
  id: 'metric-self-test',
  category: 'self-test',
  query: 'test query',
  relevance: {
    1: 3,
    2: 2,
    3: 1,
  },
};

const ranked: RankedEvent[] = [
  { eventId: 3, combinedDistance: 0.1, eventDistance: 0.1, venueDistance: null, bestSource: 'event' },
  { eventId: 2, combinedDistance: 0.2, eventDistance: null, venueDistance: 0.2, bestSource: 'venue' },
  { eventId: 1, combinedDistance: 0.3, eventDistance: 0.3, venueDistance: null, bestSource: 'event' },
  { eventId: 4, combinedDistance: 0.4, eventDistance: 0.4, venueDistance: null, bestSource: 'event' },
];

const result = evaluateRetrieval(testCase, ranked);

assert.equal(result.relevantCount, 2);
assert.equal(result.metrics.recallAt1, 0);
assert.equal(result.metrics.recallAt3, 1);
assert.equal(result.metrics.recallAt5, 1);
assert.equal(result.metrics.precisionAt1, 0);
assert.equal(result.metrics.precisionAt3, 2 / 3);
assert.equal(result.metrics.reciprocalRank, 0.5);
assert.ok(result.metrics.ndcgAt5 !== null);
assert.ok(result.metrics.ndcgAt5! > 0 && result.metrics.ndcgAt5! <= 1);

const perfect = evaluateRetrieval(testCase, [
  ranked[2],
  ranked[1],
  ranked[0],
  ranked[3],
]);

assert.equal(perfect.metrics.recallAt1, 0.5);
assert.equal(perfect.metrics.recallAt3, 1);
assert.equal(perfect.metrics.reciprocalRank, 1);
assert.equal(perfect.metrics.ndcgAt5, 1);

const negativeCase: RetrievalCase = {
  id: 'negative',
  category: 'negative-control',
  query: 'unrelated query',
  relevance: {},
};

const negative = evaluateRetrieval(negativeCase, ranked);

assert.equal(negative.relevantCount, 0);
assert.equal(negative.metrics.recallAt8, null);
assert.equal(negative.metrics.reciprocalRank, null);
assert.equal(negative.metrics.ndcgAt8, null);

const gradeOneOnlyCase: RetrievalCase = {
  id: 'grade-one-only',
  category: 'self-test',
  query: 'partially relevant query',
  relevance: { 7: 1 },
};

const gradeOneOnly = evaluateRetrieval(gradeOneOnlyCase, [
  { ...ranked[0], eventId: 7 },
]);
assert.equal(gradeOneOnly.relevantCount, 0);
assert.equal(gradeOneOnly.metrics.ndcgAt5, 1);
assert.equal(gradeOneOnly.metrics.ndcgAt8, 1);

const empty = evaluateRetrieval(testCase, []);
assert.equal(empty.metrics.recallAt8, 0);
assert.equal(empty.metrics.precisionAt8, 0);
assert.equal(empty.metrics.reciprocalRank, 0);

const summary = summarizeRetrieval([result, negative]);
assert.equal(summary.recallAt3, 1);
assert.equal(summary.reciprocalRank, 0.5);

console.log('PASS graded relevance and binary relevance threshold');
console.log('PASS Recall@K and Precision@K calculations');
console.log('PASS reciprocal rank');
console.log('PASS ideal ranking produces nDCG of 1');
console.log('PASS negative controls do not distort recall or nDCG averages');
console.log('PASS empty result lists');
console.log('PASS aggregate metric summaries');
console.log('\nAll semantic retrieval metric self-tests passed.');
