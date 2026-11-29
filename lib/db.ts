import { neon } from '@neondatabase/serverless';
import { isLoopbackDatabaseUrl, localSql } from './local-pg';

/** Neon HTTP in production; local PostgreSQL only when DATABASE_URL is loopback. */
export function db() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('DATABASE_URL is not configured');
  // Cast only the loopback adapter so the public return type stays the Neon client.
  if (isLoopbackDatabaseUrl(url)) return localSql(url) as never;
  return neon(url);
}
