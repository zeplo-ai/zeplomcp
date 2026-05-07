import { sql, SQL } from "drizzle-orm";
import type { PgTable } from "drizzle-orm/pg-core";
import { db } from "../db.js";
import type { PaginatedResult } from "../types.js";

export async function paginateTable<T extends PgTable>(
  table: T,
  conditions: SQL | undefined,
  options: {
    page?: number;
    limit?: number;
    orderBy?: SQL;
  } = {}
): Promise<PaginatedResult<T["$inferSelect"]>> {
  const page = Math.max(1, options.page ?? 1);
  const limit = Math.min(100, Math.max(1, options.limit ?? 10));
  const offset = (page - 1) * limit;

  const whereClause = conditions ? sql`WHERE ${conditions}` : sql``;
  const orderClause = options.orderBy ? sql`ORDER BY ${options.orderBy}` : sql``;

  const dataQuery = sql`SELECT * FROM ${table} ${whereClause} ${orderClause} LIMIT ${limit} OFFSET ${offset}`;
  const countQuery = sql`SELECT COUNT(*)::int as count FROM ${table} ${whereClause}`;

  const [dataResult, countResult] = await Promise.all([
    db.execute(dataQuery),
    db.execute(countQuery),
  ]);

  const total = (countResult.rows[0] as any)?.count ?? 0;
  const data = dataResult.rows as T["$inferSelect"][];

  return {
    data,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
}
