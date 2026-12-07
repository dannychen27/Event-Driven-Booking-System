const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");

const root = path.resolve(__dirname, "..");

const PRIVATE_FRONTEND_ENV_NAMES = [
  "DATABASE_URL",
  "DB_HOST",
  "DB_NAME",
  "DB_PASSWORD",
  "DB_PORT",
  "DB_USER",
  "DB_SSL",
  "DB_POOL_MAX",
  "FRONTEND_ORIGIN",
  "GEMINI_API_KEY",
  "PGPASSWORD",
  "PGUSER",
  "AWS_SECRET_ACCESS_KEY",
  "RENDER_API_KEY",
];

const PLACEHOLDER_PATTERN =
  /(?:^|[^a-z0-9])(?:test|dummy|fake|example|placeholder|changeme|not[-_ ]a[-_ ]real|replace_me|redacted)(?:$|[^a-z0-9])|(?:^|[^a-z0-9])your_[a-z0-9_]*/i;

const CREDENTIAL_PATTERNS = [
  ["Google API key", /\bAIza[0-9A-Za-z_-]{30,}\b/],
  ["AWS access key", /\bAKIA[0-9A-Z]{16}\b/],
  ["GitHub token", /\bgh[pousr]_[A-Za-z0-9_]{30,}\b/],
  ["OpenAI-style secret key", /\bsk-[A-Za-z0-9_-]{24,}\b/],
  ["PEM private key", /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/],
  [
    "Credential-bearing PostgreSQL URL",
    /\bpostgres(?:ql)?:\/\/[^/\s:@]+:[^@\s]+@/i,
  ],
];

const SECRET_ASSIGNMENT =
  /\b([A-Za-z][A-Za-z0-9_]*(?:API_KEY|SECRET|PASSWORD|PASSWD|TOKEN|PRIVATE_KEY)|password|passwd|token|secret|private_key)\b\s*[:=]\s*["'`]([^"'`]{12,})["'`]/gi;

function isPlaceholder(value) {
  return PLACEHOLDER_PATTERN.test(value);
}

function findCredentialPatterns(content) {
  return CREDENTIAL_PATTERNS
    .filter(([, pattern]) => pattern.test(content))
    .map(([label]) => label);
}

function findSecretAssignments(content) {
  const matches = [];
  SECRET_ASSIGNMENT.lastIndex = 0;
  let match;

  while ((match = SECRET_ASSIGNMENT.exec(content)) !== null) {
    const value = match[2];

    if (isPlaceholder(value)) continue;

    // Local test connection strings are not production credentials.
    if (/^postgres(?:ql)?:\/\/[^/]*@(?:localhost|127\.0\.0\.1)(?::|\/)/i.test(value)) {
      continue;
    }

    matches.push(match[1]);
  }

  return matches;
}

function findPrivateFrontendNames(content) {
  return PRIVATE_FRONTEND_ENV_NAMES.filter((name) =>
    new RegExp(`\\b${name}\\b`).test(content),
  );
}

function selfTest() {
  const tests = [
    [
      "detects a Google API key",
      () => findCredentialPatterns("const key = AIza" + "A".repeat(35))
        .includes("Google API key"),
    ],
    [
      "detects a credential-bearing PostgreSQL URL",
      () => findCredentialPatterns(
        "postgresql://user:" + "real-password@db.example.net/app",
      ).includes("Credential-bearing PostgreSQL URL"),
    ],
    [
      "detects a hardcoded secret assignment",
      () => findSecretAssignments(
        'GEMINI_' + 'API_KEY = "' + "real-secret-value-12345" + '"',
      ).includes("GEMINI_API_KEY"),
    ],
    [
      "detects a lowercase password assignment",
      () => findSecretAssignments(
        'password = "' + "real-password-value-12345" + '"',
      ).includes("password"),
    ],
    [
      "detects an AWS access key",
      () => findCredentialPatterns("AKIA" + "A".repeat(16))
        .includes("AWS access key"),
    ],
    [
      "detects a GitHub token",
      () => findCredentialPatterns("ghp_" + "A".repeat(35))
        .includes("GitHub token"),
    ],
    [
      "detects a PEM private key header",
      () => findCredentialPatterns(
        "-----BEGIN " + "PRIVATE KEY-----",
      ).includes("PEM private key"),
    ],
    [
      "ignores a placeholder secret assignment",
      () => findSecretAssignments('GEMINI_TEST_API_KEY = "test-api-key"').length === 0,
    ],
    [
      "detects a real secret containing the substring test",
      () => findSecretAssignments(
        'GEMINI_' + 'API_KEY = "contest-secret-value-12345"',
      ).includes("GEMINI_API_KEY"),
    ],
    [
      "detects a private frontend environment name",
      () => findPrivateFrontendNames("const url = process.env.DATABASE_URL")
        .includes("DATABASE_URL"),
    ],
    [
      "allows public frontend API configuration",
      () => findPrivateFrontendNames("import.meta.env.VITE_API_BASE_URL").length === 0,
    ],
  ];

  let failures = 0;

  for (const [label, test] of tests) {
    const passed = test();
    console.log(`${passed ? "PASS" : "FAIL"}: ${label}`);
    if (!passed) failures += 1;
  }

  if (failures) {
    console.error(`\nFAIL: ${failures} source-security self-test(s) failed.`);
    process.exit(1);
  }

  console.log(`\nPASS: All ${tests.length} source-security self-tests passed.`);
}

if (process.argv.includes("--self-test")) {
  selfTest();
  process.exit(0);
}

const trackedFiles = execFileSync(
  "git",
  ["ls-files", "--cached", "--others", "--exclude-standard", "-z"],
  {
    cwd: root,
    encoding: "utf8",
  },
).split("\0").filter(Boolean);

const findings = [];
let scannedFiles = 0;
let frontendFiles = 0;

for (const relativePath of trackedFiles) {
  const fullPath = path.join(root, relativePath);

  let content;
  try {
    content = fs.readFileSync(fullPath, "utf8");
  } catch {
    continue;
  }

  // Ignore binary files.
  if (content.includes("\0")) continue;

  scannedFiles += 1;

  for (const label of findCredentialPatterns(content)) {
    findings.push(`${relativePath}: credential pattern (${label})`);
  }

  for (const name of findSecretAssignments(content)) {
    findings.push(`${relativePath}: possible hardcoded secret assignment (${name})`);
  }

  if (relativePath.startsWith("3. frontend/")) {
    frontendFiles += 1;

    for (const name of findPrivateFrontendNames(content)) {
      findings.push(
        `${relativePath}: backend-only environment variable reference (${name})`,
      );
    }
  }
}

console.log("Repository Source Security Scan");
console.log("============================");
console.log(`Tracked text files scanned: ${scannedFiles}`);
console.log(`Frontend files scanned: ${frontendFiles}`);

if (findings.length > 0) {
  console.error("\nFAIL: Potential source-level security exposure detected.");

  for (const finding of [...new Set(findings)]) {
    console.error(`  - ${finding}`);
  }

  console.error("\nSecret values are intentionally omitted.");
  process.exit(1);
}

console.log("\nRESULT: PASS");
console.log("No recognized credential patterns, suspicious secret assignments,");
console.log("or backend-only environment variable references were detected.");
