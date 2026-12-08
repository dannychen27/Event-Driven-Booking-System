const { execFileSync } = require("node:child_process");
const path = require("node:path");
const fs = require("node:fs");

const projectRoot = path.resolve(__dirname, "..");
const scannerPath = path.join(
  __dirname,
  "check-frontend-bundle-security.cjs",
);

const PRIVATE_ENV_NAMES = [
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
];

const CREDENTIAL_LABELS = [
  "PostgreSQL connection URL",
  "Google API key",
  "AWS access key",
  "PEM private key",
];

const SECRET_ENV_NAMES = [
  "DATABASE_URL",
  "DB_PASSWORD",
  "GEMINI_API_KEY",
  "PGPASSWORD",
  "AWS_SECRET_ACCESS_KEY",
];

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

function extractSection(output, heading, nextHeading) {
  const start = output.indexOf(heading);
  assert(start !== -1, `Missing report section: ${heading}`);

  const end = nextHeading
    ? output.indexOf(nextHeading, start + heading.length)
    : output.length;

  assert(end !== -1, `Missing following section: ${nextHeading}`);

  return output.slice(start, end);
}

try {
  const output = execFileSync(process.execPath, [scannerPath], {
    cwd: projectRoot,
    encoding: "utf8",
    env: process.env,
  });

  const scannedSection = extractSection(
    output,
    "SCANNED FILES",
    "PRIVATE ENVIRONMENT NAMES",
  );

  const scannedFiles = [
    ...scannedSection.matchAll(/^\s+- (.+)$/gm),
  ].map((match) => match[1]);

  assert(scannedFiles.length > 0, "No scanned files were reported.");

  const privateSection = extractSection(
    output,
    "PRIVATE ENVIRONMENT NAMES",
    "POPULATED SECRET VALUES",
  );

  for (const name of PRIVATE_ENV_NAMES) {
    assert(
      privateSection.includes(`  - ${name}\n`),
      `Missing private environment name: ${name}`,
    );

    for (const file of scannedFiles) {
      assert(
        privateSection.includes(`      - ${file}`),
        `Private environment coverage is missing ${file}.`,
      );
    }
  }

  const secretSection = extractSection(
    output,
    "POPULATED SECRET VALUES",
    "CREDENTIAL PATTERNS",
  );

  const secretEntries = [
    ...secretSection.matchAll(
      /^  - ([A-Z0-9_]+) \(source: (process\.env|\.env)\)$/gm,
    ),
  ];

  const noConfiguredSecrets =
    "No configured secret values met the minimum length.";

  if (secretEntries.length === 0) {
    assert(
      secretSection.includes(noConfiguredSecrets),
      "Missing empty-secret-section explanation.",
    );
  } else {
    assert(
      !secretSection.includes(noConfiguredSecrets),
      "Empty-secret explanation appeared despite reported secrets.",
    );
  }

  const envFile = path.join(projectRoot, ".env");
  let fileEnvironment = {};

  if (fs.existsSync(envFile)) {
    const dotenvPath = require.resolve("dotenv", {
      paths: [path.join(projectRoot, "4. backend")],
    });
    const dotenv = require(dotenvPath);
    fileEnvironment = dotenv.parse(fs.readFileSync(envFile));
  }

  for (let index = 0; index < secretEntries.length; index += 1) {
    const entry = secretEntries[index];
    const name = entry[1];
    const sourceName = entry[2];
    const nextEntry = secretEntries[index + 1];

    assert(
      SECRET_ENV_NAMES.includes(name),
      `Unexpected populated secret name: ${name}`,
    );

    const blockStart = entry.index;
    const blockEnd = nextEntry ? nextEntry.index : secretSection.length;
    const entryBlock = secretSection.slice(blockStart, blockEnd);

    assert(
      entryBlock.includes(`Checked in (${scannedFiles.length} files):`),
      `Incorrect file coverage count for secret: ${name}`,
    );

    for (const file of scannedFiles) {
      assert(
        entryBlock.includes(`      - ${file}`),
        `Secret ${name} is missing file coverage for ${file}.`,
      );
    }

    assert(
      /    Matches: (?:none|.+)\n/.test(entryBlock),
      `Missing match result for secret: ${name}`,
    );

    const value = process.env[name] || fileEnvironment[name];

    assert(
      typeof value === "string" && value.length >= 12,
      `Reported secret ${name} has no corresponding configured value.`,
    );

    const expectedSource = process.env[name] ? "process.env" : ".env";

    assert(
      sourceName === expectedSource,
      `Incorrect source reported for secret: ${name}`,
    );

    assert(
      !output.includes(value),
      `Potential secret value exposure in report for: ${name}`,
    );
  }

  const credentialSection = extractSection(
    output,
    "CREDENTIAL PATTERNS",
    "RESULT: PASS",
  );

  for (const label of CREDENTIAL_LABELS) {
    assert(
      credentialSection.includes(`  - ${label}\n`),
      `Missing credential pattern: ${label}`,
    );

    for (const file of scannedFiles) {
      assert(
        credentialSection.includes(`      - ${file}`),
        `Credential pattern coverage is missing ${file}.`,
      );
    }
  }

  assert(
    output.includes("RESULT: PASS"),
    "Scanner did not report a passing result.",
  );

  console.log("PASS: Detailed frontend security report verification.");
  console.log(`Scanned files verified: ${scannedFiles.length}`);
  console.log(`Private environment names verified: ${PRIVATE_ENV_NAMES.length}`);
  console.log(`Populated secret values verified: ${secretEntries.length}`);
  console.log(`Credential patterns verified: ${CREDENTIAL_LABELS.length}`);
  console.log("File coverage verified for every reported rule.");
} catch (error) {
  console.error("FAIL: Frontend security report verification.");
  console.error(error.message);

  if (error.stderr) {
    console.error(error.stderr.toString());
  }

  process.exit(1);
}
