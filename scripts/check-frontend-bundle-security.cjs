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
    const value = process.env[name] || fileEnvironment[name];

    // Avoid scanning short, generic values that can create false positives.
    if (typeof value === "string" && value.length >= 12) {
      secrets.push({ name, value });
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

  return files;
}

if (!fs.existsSync(distDirectory)) {
  console.error(
    "FAIL: Frontend production bundle not found. Run the frontend build first.",
  );
  process.exit(1);
}

const files = collectFiles(distDirectory);
if (files.length === 0) {
  console.error("FAIL: Frontend production bundle is empty.");
  process.exit(1);
}

const privateNamePattern = new RegExp(
  `\\b(?:${PRIVATE_ENV_NAMES.join("|")})\\b`,
);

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

for (const file of files) {
  const relativePath = path.relative(projectRoot, file);
  const content = fs.readFileSync(file, "utf8");

  for (const name of PRIVATE_ENV_NAMES) {
    const pattern = new RegExp(`\\b${name}\\b`);

    if (pattern.test(content)) {
      findings.push(`${relativePath}: private environment variable name (${name})`);
    }
  }

  for (const secret of secrets) {
    if (content.includes(secret.value)) {
      findings.push(
        `${relativePath}: populated private environment value (${secret.name})`,
      );
    }
  }

  for (const credential of credentialPatterns) {
    if (credential.pattern.test(content)) {
      findings.push(`${relativePath}: credential pattern (${credential.label})`);
    }
  }
}

if (findings.length > 0) {
  console.error("FAIL: Potential private configuration exposure in frontend bundle.");

  for (const finding of [...new Set(findings)]) {
    console.error(`  - ${finding}`);
  }

  console.error(
    "Sensitive values are intentionally omitted from this report.",
  );
  process.exit(1);
}

console.log("PASS: Frontend production bundle security scan.");
console.log(`Scanned files: ${files.length}`);
console.log(`Private environment names checked: ${PRIVATE_ENV_NAMES.length}`);
console.log(`Populated secret values checked: ${secrets.length}`);
console.log(`Credential patterns checked: ${credentialPatterns.length}`);
