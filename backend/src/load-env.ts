// When running on the host (not in Docker), load the repo-root .env.
// npm workspace scripts run with cwd = backend/. Variables that are already set
// (e.g. by docker compose) are not overwritten.
try {
  process.loadEnvFile('../.env');
} catch {
  // no .env file - rely on the real environment
}
