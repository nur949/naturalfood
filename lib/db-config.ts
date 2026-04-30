export function isDatabaseConfigured() {
  const url = process.env.DATABASE_URL;
  return Boolean(
    url &&
      url.startsWith("mongodb") &&
      !url.includes("USER:PASSWORD") &&
      !url.includes("CLUSTER.mongodb.net") &&
      !url.includes("/DATABASE")
  );
}

export function databaseSetupMessage() {
  return "Database is not configured. Add a real MongoDB Atlas DATABASE_URL in .env.";
}
