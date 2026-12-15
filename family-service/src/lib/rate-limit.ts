import type { Pool } from 'pg';
import { ApiError } from './errors.js';

/**
 * Sliding-window limiter backed by family_rate_hits. Kept behind an interface
 * so route tests run without a database.
 */
export interface RateLimiter {
  /** Returns true when the action is allowed, false when it must be refused. */
  consume(key: string, limit: number, windowSeconds: number): Promise<boolean>;
}

/** Counts one attempt, and refuses it once the limit is reached. */
export async function enforceLimit(limiter: RateLimiter, key: string, limit: number, windowSeconds: number) {
  if (!await limiter.consume(key, limit, windowSeconds)) throw new ApiError('rate_limited', 'Try again later.');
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
      const connection = await pool.connect();
      try {
        await connection.query('begin');
        await connection.query('select pg_advisory_xact_lock(hashtextextended($1, 0))', [key]);
        await connection.query(
          "delete from family_rate_hits where bucket = $1 and at <= now() - ($2::int * interval '1 second')",
          [key, windowSeconds],
        );
        const { rowCount } = await connection.query(
          `insert into family_rate_hits (bucket) select $1
           where (select count(*) from family_rate_hits where bucket = $1) < $2`,
          [key, limit],
        );
        await connection.query('commit');
        return rowCount === 1;
      } catch (error) {
        await connection.query('rollback');
        throw error;
      } finally {
        connection.release();
      }
    },
  };
}
