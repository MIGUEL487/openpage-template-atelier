import { neon, type NeonQueryFunction } from '@neondatabase/serverless';

let cachedSql: NeonQueryFunction<false, false> | null = null;

/**
 * Cliente HTTP do Neon (sem estado, sem pool TCP).
 * A connection string vem exclusivamente de DATABASE_URL (secret no Cloudflare).
 */
export function getSql(): NeonQueryFunction<false, false> | null {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) return null;
  if (!cachedSql) {
    cachedSql = neon(connectionString);
  }
  return cachedSql;
}
