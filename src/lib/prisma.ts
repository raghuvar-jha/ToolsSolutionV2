import { PrismaNeon } from "@prisma/adapter-neon";
import { PrismaClient } from "@prisma/client";

// Data access goes through lib/queries/*. Components never import this module directly.
// No "server-only" import here, because the seed script (tsx, outside Next) uses this client too.

function createPrismaClient(): PrismaClient {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is not set. Add the Neon pooled connection string to .env.");
  }
  // Node 22+ has a global WebSocket, which @neondatabase/serverless uses for its Pool.
  const adapter = new PrismaNeon({ connectionString });
  return new PrismaClient({ adapter });
}

const globalForPrisma = globalThis as typeof globalThis & { prisma?: PrismaClient };

/** Singleton client. Cached on globalThis in dev so HMR doesn't open a new pool per reload. */
export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
