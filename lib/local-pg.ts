import { Pool } from 'pg';

const LOOPBACK = new Set(['127.0.0.1', 'localhost', '::1']);

/** True when DATABASE_URL points at this machine. Never logs the URL. */
export function isLoopbackDatabaseUrl(url: string): boolean {
  try {
    return LOOPBACK.has(new URL(url).hostname);
  } catch {
    return false;
  }
}

export type SqlClient = {
  (strings: TemplateStringsArray, ...values: unknown[]): Promise<Record<string, unknown>[]>;
  query(text: string, params?: unknown[]): Promise<Record<string, unknown>[]>;
  transaction(queries: PromiseLike<unknown>[]): Promise<unknown[]>;
};

const pools = new Map<string, Pool>();

/**
 * A Neon-like tagged-template client for a local PostgreSQL server.
 * Production continues to use the Neon HTTP driver; this path is only
 * taken when DATABASE_URL is loopback.
 */
export function localSql(url: string): SqlClient {
  let pool = pools.get(url);
  if (!pool) {
    pool = new Pool({ connectionString: url, max: 8 });
    pools.set(url, pool);
  }

  const run = async (text: string, params: unknown[] = []) => {
    const result = await pool!.query(text, params);
    return result.rows as Record<string, unknown>[];
  };

  const sql = ((strings: TemplateStringsArray, ...values: unknown[]) => {
    const parts: string[] = [];
    const params: unknown[] = [];
    strings.forEach((chunk, i) => {
      parts.push(chunk);
      if (i < values.length) {
        params.push(values[i]);
        parts.push(`$${params.length}`);
      }
    });
    return run(parts.join(''), params);
  }) as SqlClient;

  sql.query = (text, params) => run(text, params);
  sql.transaction = async queries => {
    const client = await pool!.connect();
    try {
      await client.query('BEGIN');
      const out: unknown[] = [];
      for (const query of queries) out.push(await query);
      await client.query('COMMIT');
      return out;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  };
  return sql;
}
