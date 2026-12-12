import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { evaluateRanking, summarizeRanking } from './ranking-metrics';
import { evaluateNegativeControl, summarizeNegativeControls } from './full-pipeline-metrics';
import { retrievalCases } from './retrieval-cases';

const directory = '0. tests/evaluation/semantic-retrieval';
const vectorInput = `${directory}/results.json`;
const pipelineInput = `${directory}/full-pipeline-results.json`;
const vectorOutput = `${directory}/reviewed-results.json`;
const pipelineOutput = `${directory}/reviewed-full-pipeline-results.json`;

function hash(path: string): string {
  return createHash('sha256').update(readFileSync(path)).digest('hex');
}

function readJson(path: string): any {
  return JSON.parse(readFileSync(path, 'utf8'));
}

function writeJson(path: string, value: unknown): void {
  writeFileSync(path, `${JSON.stringify(value, null, 2)}\n`, {
    encoding: 'utf8',
    flag: 'wx',
  });
}

if (existsSync(vectorOutput) || existsSync(pipelineOutput)) {
  throw new Error(
    'Reviewed output already exists. Move or rename both reviewed output files before recalculating.',
  );
}

const originalHashes = {
  vector: hash(vectorInput),
  pipeline: hash(pipelineInput),
};

const vector = readJson(vectorInput);
const pipeline = readJson(pipelineInput);

if (vector.version !== 1 || pipeline.version !== 1) {
  throw new Error('Unexpected input result-file version.');
}

const casesById = new Map(retrievalCases.map((testCase) => [testCase.id, testCase]));

function reviewedCase(id: string) {
  const testCase = casesById.get(id);
  if (!testCase) throw new Error(`Unknown benchmark case: ${id}`);
  return testCase;
}

const vectorResults = vector.results.map((result: any) => {
  const testCase = reviewedCase(result.testCase.id);
  const evaluation = evaluateRanking(
    testCase,
    result.rankedEvents.map((event: any) => event.eventId),
  );

  return {
    ...result,
    testCase,
    metrics: evaluation.metrics,
    relevantCount: evaluation.relevantCount,
  };
});

const vectorSummary = summarizeRanking(
  vectorResults.map((result: any) => ({
    relevantCount: result.relevantCount,
    metrics: result.metrics,
  })),
);

const pipelineResults = pipeline.results.map((result: any) => {
  const testCase = reviewedCase(result.testCase.id);

  if (result.errorType === 'execution') {
    return { ...result, testCase };
  }

  if (testCase.category === 'negative-control') {
    const negativeControl = evaluateNegativeControl(result.returnedEventIds);
    return { ...result, testCase, negativeControl };
  }

  const evaluation = evaluateRanking(testCase, result.returnedEventIds);
  return {
    ...result,
    testCase,
    ranking: evaluation,
  };
});

const completedPipelineResults = pipelineResults.filter(
  (result: any) => result.errorType !== 'execution',
);
const positivePipelineResults = completedPipelineResults.filter(
  (result: any) => result.testCase.category !== 'negative-control',
);
const negativePipelineResults = completedPipelineResults
  .filter((result: any) => result.testCase.category === 'negative-control')
  .map((result: any) => result.negativeControl);

const pipelineSummary = summarizeRanking(
  positivePipelineResults.map((result: any) => result.ranking),
);
const negativeSummary = summarizeNegativeControls(negativePipelineResults);

const vectorReport = {
  version: 1,
  source: vectorInput,
  methodology: 'Recalculated from saved vector rankings using current reviewed relevance annotations. No database or API access.',
  originalUpdatedAt: vector.updatedAt,
  reviewedAt: new Date().toISOString(),
  summary: vectorSummary,
  results: vectorResults,
};

const pipelineReport = {
  version: 1,
  source: pipelineInput,
  methodology: 'Recalculated from saved deployed-API responses using current reviewed relevance annotations. No API or database access.',
  originalUpdatedAt: pipeline.updatedAt,
  reviewedAt: new Date().toISOString(),
  summary: pipelineSummary,
  negativeControls: negativeSummary,
  results: pipelineResults,
};

writeJson(vectorOutput, vectorReport);
writeJson(pipelineOutput, pipelineReport);

const finalHashes = {
  vector: hash(vectorInput),
  pipeline: hash(pipelineInput),
};

if (
  originalHashes.vector !== finalHashes.vector ||
  originalHashes.pipeline !== finalHashes.pipeline
) {
  throw new Error('Original result-file hash changed unexpectedly.');
}

console.log('Reviewed metrics recalculated successfully.');
console.log(`Vector report: ${vectorOutput}`);
console.log(`Pipeline report: ${pipelineOutput}`);
console.log('Original result files: SHA-256 unchanged.');
console.log(`Vector cases: ${vectorResults.length}`);
console.log(`Pipeline cases: ${pipelineResults.length}`);
console.log(`Positive pipeline cases: ${positivePipelineResults.length}`);
console.log(`Negative controls: ${negativePipelineResults.length}`);
console.log('\nVector summary:');
console.log(JSON.stringify(vectorSummary, null, 2));
console.log('\nFull-pipeline summary:');
console.log(JSON.stringify(pipelineSummary, null, 2));
console.log('\nNegative-control summary:');
console.log(JSON.stringify(negativeSummary, null, 2));
