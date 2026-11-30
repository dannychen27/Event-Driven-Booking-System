const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");

const ROOT_DIR = path.resolve(__dirname, "..");
const SITE_DIR = path.join(ROOT_DIR, "site", "coverage");

const COVERAGE_SUMMARIES = {
  backend: path.join(
      ROOT_DIR,
      "4. backend/coverage/coverage-summary.json"
  ),
  frontend: path.join(
      ROOT_DIR,
      "3. frontend/coverage/coverage-summary.json"
  ),
};

function getTestReportPath(project) {
  return path.join(
    process.env.RUNNER_TEMP || "/tmp",
    `${project}-test-results.json`
  );
}

function readJsonFile(filename) {
  return JSON.parse(fs.readFileSync(filename, "utf8"));
}

function readCoverageSummary(filename) {
  const report = readJsonFile(filename);
  const total = report.total;

  if (!total || typeof total !== "object") {
    throw new Error(`Missing total coverage metrics in ${filename}`);
  }

  const metrics = ["statements", "branches", "functions", "lines"];

  for (const metric of metrics) {
    const percentage = total[metric]?.pct;

    if (
        typeof percentage !== "number" ||
        !Number.isFinite(percentage) ||
        percentage < 0 ||
        percentage > 100
    ) {
      throw new Error(
          `Missing or invalid ${metric} coverage in ${filename}`
      );
    }
  }

  return {
    statements: total.statements.pct,
    branches: total.branches.pct,
    functions: total.functions.pct,
    lines: total.lines.pct,
  };
}

function readTestCounts(filename) {
  const report = readJsonFile(filename);

  const { numPassedTests, numFailedTests, numTotalTests, success } = report;

  if (
    !Number.isInteger(numPassedTests) ||
    !Number.isInteger(numFailedTests) ||
    !Number.isInteger(numTotalTests)
  ) {
    throw new Error(`Missing or invalid test counts in ${filename}`);
  }

  if (!success || numFailedTests !== 0) {
    throw new Error(`Tests failed in ${filename}`);
  }

  if (numPassedTests + numFailedTests !== numTotalTests) {
    throw new Error(`Inconsistent test counts in ${filename}`);
  }

  return {
    passed: numPassedTests,
    failed: numFailedTests,
    total: numTotalTests,
  };
}

function getTorontoTimestamp(date) {
  return new Intl.DateTimeFormat("en-CA", {
    month: "long",
    day: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
    timeZone: "America/Toronto",
  }).format(date);
}

function getGitValue(args) {
  try {
    return execFileSync("git", args, {
      cwd: ROOT_DIR,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
  } catch {
    return "";
  }
}

function createCoverageMetadata() {
  const backend = readTestCounts(getTestReportPath("backend"));
  const frontend = readTestCounts(getTestReportPath("frontend"));

  const backendCoverage = readCoverageSummary(COVERAGE_SUMMARIES.backend);
  const frontendCoverage = readCoverageSummary(COVERAGE_SUMMARIES.frontend);

  const now = new Date();

  function getRate(count, total) {
    return total === 0 ? 0 : Number(((count / total) * 100).toFixed(2));
  }

  function getTestDisplay(count, total) {
    return `${count}/${total} (${getRate(count, total)}%)`;
  }

  // workflow_run executes in the publishing workflow's context.
  // Prefer the original CI run's SHA and branch when they are supplied.
  const commit =
      process.env.COVERAGE_SOURCE_SHA ||
      process.env.GITHUB_SHA ||
      getGitValue(["rev-parse", "HEAD"]) ||
      "local";
  const commitShort = commit === "local" ? "local" : commit.slice(0, 7);
  const branch =
      process.env.COVERAGE_SOURCE_BRANCH ||
      process.env.GITHUB_REF_NAME ||
      getGitValue(["branch", "--show-current"]) ||
      "local";

  const metadata = {
    generatedAt: now.toISOString(),
    generatedAtDisplay: getTorontoTimestamp(now),
    commit,
    commitShort,
    branch,

    backendStatements: backendCoverage.statements,
    backendBranches: backendCoverage.branches,
    backendFunctions: backendCoverage.functions,
    backendLines: backendCoverage.lines,

    frontendStatements: frontendCoverage.statements,
    frontendBranches: frontendCoverage.branches,
    frontendFunctions: frontendCoverage.functions,
    frontendLines: frontendCoverage.lines,

    backendTestsPassed: backend.passed,
    frontendTestsPassed: frontend.passed,
    totalTestsPassed: backend.passed + frontend.passed,

    backendTestsTotal: backend.total,
    frontendTestsTotal: frontend.total,
    totalTests: backend.total + frontend.total,

    backendTestsFailed: backend.failed,
    frontendTestsFailed: frontend.failed,

    backendTestsPassedDisplay: getTestDisplay(backend.passed, backend.total),
    backendTestsFailedDisplay: getTestDisplay(backend.failed, backend.total),

    frontendTestsPassedDisplay: getTestDisplay(frontend.passed, frontend.total),
    frontendTestsFailedDisplay: getTestDisplay(frontend.failed, frontend.total),

    totalTestsPassedDisplay: getTestDisplay(
        backend.passed + frontend.passed,
        backend.total + frontend.total
    ),
    totalTestsFailedDisplay: getTestDisplay(
        backend.failed + frontend.failed,
        backend.total + frontend.total
    ),

    backendTestPassRate: getRate(backend.passed, backend.total),
    frontendTestPassRate: getRate(frontend.passed, frontend.total),
    totalTestsPassRate: getRate(backend.passed + frontend.passed, backend.total + frontend.total),

    backendTestFailureRate: getRate(backend.failed, backend.total),
    frontendTestFailureRate: getRate(frontend.failed, frontend.total),
    totalTestsFailureRate: getRate(backend.failed + frontend.failed, backend.total + frontend.total),
  };

  const sourceRunId = process.env.COVERAGE_SOURCE_RUN_ID;
  const sourceRunAttempt = process.env.COVERAGE_SOURCE_RUN_ATTEMPT;
  const sourceRunStartedAt = process.env.COVERAGE_SOURCE_RUN_STARTED_AT;

  if (sourceRunId || sourceRunAttempt || sourceRunStartedAt) {
    if (
      !/^\d+$/.test(sourceRunId || "") ||
      !/^\d+$/.test(sourceRunAttempt || "") ||
      !sourceRunStartedAt ||
      Number(sourceRunAttempt) < 1
    ) {
      throw new Error("Incomplete or invalid source CI run metadata");
    }

    const startedAt = new Date(sourceRunStartedAt);

    if (Number.isNaN(startedAt.getTime())) {
      throw new Error("Invalid source CI run start timestamp");
    }

    metadata.sourceRunId = sourceRunId;
    metadata.sourceRunAttempt = Number(sourceRunAttempt);
    metadata.sourceRunStartedAt = startedAt.toISOString();
  }

  return metadata;
}

function writeCoverageMetadata(metadata) {
  fs.mkdirSync(SITE_DIR, { recursive: true });

  const outputPath = path.join(SITE_DIR, "coverage-info.json");

  fs.writeFileSync(
    outputPath,
    JSON.stringify(metadata, null, 2) + "\n"
  );

  console.log(`Coverage metadata written to ${outputPath}`);
  console.log(JSON.stringify(metadata, null, 2));
}

function writeCoverageHistoryRecord(metadata) {
  if (!metadata.sourceRunId) {
    console.log("No source CI run ID supplied; skipping history record.");
    return;
  }

  const outputPath = process.env.COVERAGE_HISTORY_OUTPUT;

  if (!outputPath) {
    throw new Error(
        "COVERAGE_HISTORY_OUTPUT is required for CI history records"
    );
  }

  const record = {
    schemaVersion: 1,
    runId: metadata.sourceRunId,
    runAttempt: metadata.sourceRunAttempt,
    runStartedAt: metadata.sourceRunStartedAt,
    ...metadata,
  };

  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, JSON.stringify(record, null, 2) + "\n");

  console.log(`Coverage history record written to ${outputPath}`);
}

function main() {
  const metadata = createCoverageMetadata();
  writeCoverageMetadata(metadata);
  writeCoverageHistoryRecord(metadata);
}

main();
