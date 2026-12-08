const fs = require("node:fs");
const path = require("node:path");

const projectRoot = path.resolve(__dirname, "..");
const distDirectory = path.join(projectRoot, "3. frontend", "dist");
const envFile = path.join(projectRoot, ".env");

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

const SECRET_ENV_NAMES = [
  "DATABASE_URL",
  "DB_PASSWORD",
  "GEMINI_API_KEY",
  "PGPASSWORD",
  "AWS_SECRET_ACCESS_KEY",
];

function collectSecretValues() {
  let fileEnvironment = {};

  if (fs.existsSync(envFile)) {
    const dotenvPath = require.resolve("dotenv", {
      paths: [path.join(projectRoot, "4. backend")],
    });
    const dotenv = require(dotenvPath);
    fileEnvironment = dotenv.parse(fs.readFileSync(envFile));
  }

  const secrets = [];

  for (const name of SECRET_ENV_NAMES) {
    const processValue = process.env[name];
    const fileValue = fileEnvironment[name];
    const value = processValue || fileValue;

    // Avoid scanning short, generic values that can create false positives.
    if (typeof value === "string" && value.length >= 12) {
      secrets.push({
        name,
        value,
        source: processValue ? "process.env" : ".env",
      });
    }
  }

  return secrets;
}

function collectFiles(directory) {
  const files = [];

  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const fullPath = path.join(directory, entry.name);

    if (entry.isDirectory()) {
      files.push(...collectFiles(fullPath));
    } else if (entry.isFile()) {
      files.push(fullPath);
    }
  }

  return files.sort();
}

function printSection(title) {
  console.log(`\n${title}`);
  console.log("-".repeat(title.length));
}

function printFileCoverage(files) {
  for (const file of files) {
    console.log(`      - ${file}`);
  }
}

function printCheckResult(label, checkedFiles, matchedFiles, details = "") {
  console.log(`  - ${label}${details}`);
  console.log(`    Checked in (${checkedFiles.length} files):`);
  printFileCoverage(checkedFiles);

  console.log(
    `    Matches: ${
      matchedFiles.length > 0 ? matchedFiles.join(", ") : "none"
    }`,
  );
}

// main section begins here

if (!fs.existsSync(distDirectory)) {
  console.error(
    "FAIL: Frontend production bundle not found. Run the frontend build first.",
  );
  process.exit(1);
}

const absoluteFiles = collectFiles(distDirectory);

if (absoluteFiles.length === 0) {
  console.error("FAIL: Frontend production bundle is empty.");
  process.exit(1);
}

const files = absoluteFiles.map((file) =>
    path.relative(projectRoot, file),
);

const fileContents = absoluteFiles.map((file) => ({
  path: path.relative(projectRoot, file),
  content: fs.readFileSync(file, "utf8"),
}));

const credentialPatterns = [
  {
    label: "PostgreSQL connection URL",
    pattern: /\bpostgres(?:ql)?:\/\/[^\s"'`]+/i,
  },
  {
    label: "Google API key",
    pattern: /\bAIza[0-9A-Za-z_-]{30,}\b/,
  },
  {
    label: "AWS access key",
    pattern: /\bAKIA[0-9A-Z]{16}\b/,
  },
  {
    label: "PEM private key",
    pattern: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,
  },
];

const secrets = collectSecretValues();
const findings = [];

const privateNameResults = PRIVATE_ENV_NAMES.map((name) => {
  const pattern = new RegExp(`\\b${name}\\b`);
  const matchedFiles = fileContents
    .filter(({ content }) => pattern.test(content))
    .map(({ path }) => path);

  for (const file of matchedFiles) {
    findings.push(
      `${file}: private environment variable name (${name})`,
    );
  }

  return { name, matchedFiles };
});

const secretResults = secrets.map((secret) => {
  const matchedFiles = fileContents
    .filter(({ content }) => content.includes(secret.value))
    .map(({ path }) => path);

  for (const file of matchedFiles) {
    findings.push(
      `${file}: populated private environment value (${secret.name})`,
    );
  }

  return {
    name: secret.name,
    source: secret.source,
    matchedFiles,
  };
});

const credentialResults = credentialPatterns.map((credential) => {
  const matchedFiles = fileContents
    .filter(({ content }) => credential.pattern.test(content))
    .map(({ path }) => path);

  for (const file of matchedFiles) {
    findings.push(
      `${file}: credential pattern (${credential.label})`,
    );
  }

  return {
    label: credential.label,
    matchedFiles,
  };
});

console.log("Frontend Production Bundle Security Scan");
console.log("=========================================");

printSection(`SCANNED FILES (${files.length})`);
for (const file of files) {
  console.log(`  - ${file}`);
}

printSection(`PRIVATE ENVIRONMENT NAMES (${PRIVATE_ENV_NAMES.length})`);
for (const result of privateNameResults) {
  printCheckResult(result.name, files, result.matchedFiles);
}

printSection(`POPULATED SECRET VALUES (${secrets.length})`);
if (secretResults.length === 0) {
  console.log("  - No configured secret values met the minimum length.");
}

for (const result of secretResults) {
  printCheckResult(
    result.name,
    files,
    result.matchedFiles,
    ` (source: ${result.source})`,
  );
}

printSection(`CREDENTIAL PATTERNS (${credentialPatterns.length})`);
for (const result of credentialResults) {
  printCheckResult(result.label, files, result.matchedFiles);
}

if (findings.length > 0) {
  console.error(
    "\nFAIL: Potential private configuration exposure in frontend bundle.",
  );

  for (const finding of [...new Set(findings)]) {
    console.error(`  - ${finding}`);
  }

  console.error(
    "Sensitive values are intentionally omitted from this report.",
  );
  process.exit(1);
}

console.log("\nRESULT: PASS");
console.log("No private environment names, populated secret values, or credential patterns were detected.");
