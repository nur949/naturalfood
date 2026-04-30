export function isDatabaseConfigured() {
  return isPostgresUrlConfigured(process.env.DATABASE_URL) && isPostgresUrlConfigured(process.env.DIRECT_URL);
}

export function databaseSetupMessage() {
  return "Database is not configured. Add a real Neon PostgreSQL DATABASE_URL and DIRECT_URL in .env.";
}

function isPostgresUrlConfigured(url: string | undefined) {
  return Boolean(
    url &&
      (url.startsWith("postgresql://") || url.startsWith("postgres://")) &&
      !url.includes("USER:PASSWORD") &&
      !url.includes("HOST") &&
      !url.includes("DATABASE") &&
      !url.includes("YOUR_NEON")
  );
}
