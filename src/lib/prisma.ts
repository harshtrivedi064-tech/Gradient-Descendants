import { PrismaClient } from "@prisma/client";

function buildDatasourceUrl(): string | undefined {
  const raw = process.env.DATABASE_URL;
  if (!raw) return undefined;
  try {
    const parsed = new URL(raw);
    const needsPgBouncer =
      parsed.hostname.includes("pooler.supabase.com") ||
      parsed.port === "6543" ||
      parsed.port === "5433";
    if (needsPgBouncer) {
      if (!parsed.searchParams.has("pgbouncer")) {
        parsed.searchParams.set("pgbouncer", "true");
      }
      if (
        (parsed.hostname.includes("pooler.supabase.com") ||
          parsed.port === "6543") &&
        !parsed.searchParams.has("connection_limit")
      ) {
        parsed.searchParams.set("connection_limit", "1");
      }
    }
    return parsed.toString();
  } catch {
    return raw;
  }
}

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

const datasourceUrl = buildDatasourceUrl();

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    ...(datasourceUrl ? { datasources: { db: { url: datasourceUrl } } } : {}),
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

globalForPrisma.prisma = prisma;
