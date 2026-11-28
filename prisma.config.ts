import { existsSync } from "node:fs";
import { defineConfig, env } from "prisma/config";

// Prisma 7 no longer loads .env itself. CI/Vercel provide real env vars instead.
if (existsSync(".env")) process.loadEnvFile(".env");

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed/index.ts",
  },
  // CLI commands (migrate, db push, studio) use the direct, non-pooled connection.
  // The app connects through the pooled DATABASE_URL via the Neon adapter (src/lib/prisma.ts).
  datasource: {
    url: env("DIRECT_URL"),
  },
});
