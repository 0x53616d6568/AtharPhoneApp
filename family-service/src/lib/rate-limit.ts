import type { Pool } from 'pg';

/**
 * Sliding-window limiter backed by family_rate_hits. Kept behind an interface
 * so route tests run without a database.
 */
export interface RateLimiter {
  /** Returns true when the action is allowed, false when it must be refused. */
  consume(key: string, limit: number, windowSeconds: number): Promise<boolean>;
}

/** Test/no-op limiter: always allows. */
export const allowAll: RateLimiter = {
  async consume() {
    return true;
  },
};

export function postgresRateLimiter(pool: Pool): RateLimiter {
  return {
    async consume(key, limit, windowSeconds) {
      const { rows } = await pool.query<{ n: number }>(
        `with window_hits as (
           select id from family_rate_hits
           where bucket = $1 and at > now() - ($2 || ' seconds')::interval
         ), _cleanup as (
           delete from family_rate_hits
           where bucket = $1 and at <= now() - ($2 || ' seconds')::interval
         ), _hit as (
           insert into family_rate_hits (bucket) values ($1) returning id
         )
         select count(*)::int as n from window_hits`,
        [key, String(windowSeconds)],
      );
      const used = rows[0]?.n ?? 0;
      return used < limit;
    },
  };
}
