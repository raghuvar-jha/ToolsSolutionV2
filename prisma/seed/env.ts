import { existsSync } from "node:fs";

// Imported first by the seed so DATABASE_URL is set before src/lib/prisma.ts creates the client.
if (existsSync(".env")) process.loadEnvFile(".env");
