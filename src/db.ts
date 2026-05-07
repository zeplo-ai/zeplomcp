import { Pool } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import * as schema from "@shared/schema";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL must be set for the Zeplo MCP server");
}

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: parseInt(process.env.MCP_DB_POOL_MAX || "5", 10),
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
  allowExitOnIdle: true,
});

pool.on("error", (err) => {
  console.error("[Zeplo MCP] Unexpected database pool error:", err.message);
});

export const db = drizzle(pool, { schema });

export async function initDatabase(): Promise<void> {
  const client = await pool.connect();
  client.release();
  console.error("[Zeplo MCP] Database connected successfully");
}

export async function closeDatabase(): Promise<void> {
  await pool.end();
}
