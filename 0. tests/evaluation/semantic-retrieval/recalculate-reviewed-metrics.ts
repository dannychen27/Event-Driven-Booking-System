import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { evaluateRanking, summarizeRanking } from "./ranking-metrics";

import { evaluateNegativeControl, summarizeNegativeControls } from "./full-pipeline-metrics";
import type { NegativeControlEvaluation } from "./full-pipeline-metrics";
import type { CaseResult, ResultsFile } from "./evaluate-full-pipeline";
import { retrievalCases } from "./retrieval-cases";
import type { RetrievalResultsFile } from "./retrieval-types";

const directory = "0. tests/evaluation/semantic-retrieval";
const vectorInput = `${directory}/results.json`;
const pipelineInput = `${directory}/full-pipeline-results.json`;
const vectorOutput = `${directory}/reviewed-results.json`;
const pipelineOutput = `${directory}/reviewed-full-pipeline-results.json`;

function hash(path: string): string {
	return createHash("sha256").update(readFileSync(path)).digest("hex");
}

function readJson(path: string): unknown {
	return JSON.parse(readFileSync(path, "utf8"));
}

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isString(value: unknown): value is string {
	return typeof value === "string";
}

function isNumber(value: unknown): value is number {
	return typeof value === "number" && Number.isFinite(value);
}

function hasTestCaseId(value: unknown): boolean {
	return isRecord(value) && isRecord(value.testCase) && isString(value.testCase.id);
}

function isVectorResultsFile(value: unknown): boolean {
	return (
		isRecord(value) &&
		value.version === 1 &&
		isString(value.model) &&
		isNumber(value.dimensions) &&
		isString(value.updatedAt) &&
		isString(value.methodology) &&
		Array.isArray(value.results) &&
		value.results.every(
			(result) =>
				hasTestCaseId(result) &&
				isRecord(result) &&
				Array.isArray(result.rankedEvents) &&
				result.rankedEvents.every((event) => isRecord(event) && isNumber(event.eventId))
		)
	);
}

function isPipelineResultsFile(value: unknown): boolean {
	return (
		isRecord(value) &&
		value.version === 1 &&
		isString(value.endpoint) &&
		isString(value.methodology) &&
		isString(value.updatedAt) &&
		Array.isArray(value.results) &&
		value.results.every((result) => {
			if (!isRecord(result) || !hasTestCaseId(result)) return false;

			if (result.errorType === "execution") {
				return (
					Array.isArray(result.errors) && result.errors.every(isString) && isString(result.failedAt)
				);
			}

			return (
				(result.responseStatus === "success" ||
					result.responseStatus === "clarification_required") &&
				Array.isArray(result.returnedEventIds) &&
				result.returnedEventIds.every(isNumber) &&
				isString(result.completedAt)
			);
		})
	);
}

function writeJson(path: string, value: unknown): void {
	writeFileSync(path, `${JSON.stringify(value, null, 2)}\n`, {
		encoding: "utf8",
		flag: "wx"
	});
}

if (existsSync(vectorOutput) || existsSync(pipelineOutput)) {
	throw new Error(
		"Reviewed output already exists. Move or rename both reviewed output files before recalculating."
	);
}

const originalHashes = {
	vector: hash(vectorInput),
	pipeline: hash(pipelineInput)
};

const vectorData = readJson(vectorInput);
const pipelineData = readJson(pipelineInput);

if (!isVectorResultsFile(vectorData)) {
	throw new Error("Invalid vector result file.");
}

if (!isPipelineResultsFile(pipelineData)) {
	throw new Error("Invalid full-pipeline result file.");
}

const vector = vectorData as RetrievalResultsFile;
const pipeline = pipelineData as ResultsFile;

const casesById = new Map(retrievalCases.map((testCase) => [testCase.id, testCase]));

function reviewedCase(id: string) {
	const testCase = casesById.get(id);
	if (!testCase) throw new Error(`Unknown benchmark case: ${id}`);
	return testCase;
}

const vectorResults = vector.results.map((result) => {
	const testCase = reviewedCase(result.testCase.id);
	const evaluation = evaluateRanking(
		testCase,
		result.rankedEvents.map((event) => event.eventId)
	);

	return {
		...result,
		testCase,
		metrics: evaluation.metrics,
		relevantCount: evaluation.relevantCount
	};
});

const vectorSummary = summarizeRanking(
	vectorResults.map((result) => ({
		relevantCount: result.relevantCount,
		metrics: result.metrics
	}))
);

const pipelineResults: CaseResult[] = pipeline.results.map((result) => {
	const testCase = reviewedCase(result.testCase.id);

	if ("errorType" in result && result.errorType === "execution") {
		return { ...result, testCase };
	}

	if (testCase.category === "negative-control") {
		const negativeControl = evaluateNegativeControl(result.returnedEventIds);
		return { ...result, testCase, negativeControl };
	}

	const evaluation = evaluateRanking(testCase, result.returnedEventIds);
	return {
		...result,
		testCase,
		ranking: evaluation
	};
});

const completedPipelineResults = pipelineResults.filter(
	(result): result is Exclude<CaseResult, { errorType: "execution" }> => !("errorType" in result)
);
const positivePipelineResults = completedPipelineResults.filter(
	(result) => result.testCase.category !== "negative-control"
);
const negativePipelineResults = completedPipelineResults
	.filter((result) => result.testCase.category === "negative-control")
	.map((result) => result.negativeControl)
	.filter((result): result is NegativeControlEvaluation => result !== undefined);

const pipelineSummary = summarizeRanking(positivePipelineResults.map((result) => result.ranking));
const negativeSummary = summarizeNegativeControls(negativePipelineResults);

const vectorReport = {
	version: 1,
	source: vectorInput,
	methodology:
		"Recalculated from saved vector rankings using current reviewed relevance annotations. No database or API access.",
	originalUpdatedAt: vector.updatedAt,
	reviewedAt: new Date().toISOString(),
	summary: vectorSummary,
	results: vectorResults
};

const pipelineReport = {
	version: 1,
	source: pipelineInput,
	methodology:
		"Recalculated from saved deployed-API responses using current reviewed relevance annotations. No API or database access.",
	originalUpdatedAt: pipeline.updatedAt,
	reviewedAt: new Date().toISOString(),
	summary: pipelineSummary,
	negativeControls: negativeSummary,
	results: pipelineResults
};

writeJson(vectorOutput, vectorReport);
writeJson(pipelineOutput, pipelineReport);

const finalHashes = {
	vector: hash(vectorInput),
	pipeline: hash(pipelineInput)
};

if (
	originalHashes.vector !== finalHashes.vector ||
	originalHashes.pipeline !== finalHashes.pipeline
) {
	throw new Error("Original result-file hash changed unexpectedly.");
}

console.log("Reviewed metrics recalculated successfully.");
console.log(`Vector report: ${vectorOutput}`);
console.log(`Pipeline report: ${pipelineOutput}`);
console.log("Original result files: SHA-256 unchanged.");
console.log(`Vector cases: ${vectorResults.length}`);
console.log(`Pipeline cases: ${pipelineResults.length}`);
console.log(`Positive pipeline cases: ${positivePipelineResults.length}`);
console.log(`Negative controls: ${negativePipelineResults.length}`);
console.log("\nVector summary:");
console.log(JSON.stringify(vectorSummary, null, 2));
console.log("\nFull-pipeline summary:");
console.log(JSON.stringify(pipelineSummary, null, 2));
console.log("\nNegative-control summary:");
console.log(JSON.stringify(negativeSummary, null, 2));
