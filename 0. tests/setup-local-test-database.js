const isGitHubActions = process.env.GITHUB_ACTIONS === "true";
const localUser = process.env.USER;

if (!isGitHubActions && !localUser) {
  throw new Error(
    "A local operating-system USER is required for the test database connection.",
  );
}

if (
  isGitHubActions &&
  (!process.env.DB_USER || !process.env.DB_PASSWORD)
) {
  throw new Error(
    "GitHub Actions must provide DB_USER and DB_PASSWORD for PostgreSQL.",
  );
}

process.env.DATABASE_URL = "";
process.env.DB_NAME = "booking_system_test";
process.env.DB_HOST = "localhost";
process.env.DB_PORT = "5432";

if (!isGitHubActions) {
  process.env.DB_USER = localUser;
  process.env.DB_PASSWORD = "";
}
