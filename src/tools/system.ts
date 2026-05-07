import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { db, pool } from "../db.js";
import { plans, subscriptions, users } from "@shared/schema";
import { eq, desc, sql } from "drizzle-orm";
import { formatResult } from "../utils/formatters.js";

export function registerSystemTools(server: McpServer) {
  server.tool(
    "system_health",
    "Check database connectivity and system status",
    {},
    async () => {
      const start = Date.now();
      const client = await pool.connect();
      client.release();
      const latencyMs = Date.now() - start;

      const [userCount] = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(users);
      const [channelCount] = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(sql.raw("(SELECT 1) as _"));

      return formatResult({
        status: "healthy",
        database: "connected",
        latencyMs,
        timestamp: new Date().toISOString(),
      });
    }
  );

  server.tool(
    "system_plans",
    "List available subscription plans with features and pricing",
    {},
    async () => {
      const allPlans = await db
        .select({
          id: plans.id,
          name: plans.name,
          description: plans.description,
          popular: plans.popular,
          monthlyPrice: plans.monthlyPrice,
          annualPrice: plans.annualPrice,
          features: plans.features,
          permissions: plans.permissions,
        })
        .from(plans)
        .orderBy(plans.createdAt);
      return formatResult(allPlans);
    }
  );

  server.tool(
    "system_subscription_status",
    "Get current subscription status for a user",
    {
      userId: z.string().describe("User ID to check subscription for"),
    },
    async ({ userId }) => {
      const [sub] = await db
        .select()
        .from(subscriptions)
        .where(eq(subscriptions.userId, userId))
        .limit(1);

      if (!sub) {
        return formatResult({ active: false, message: "No subscription found" });
      }

      const plan = sub.planId
        ? await db
            .select()
            .from(plans)
            .where(eq(plans.id, sub.planId))
            .limit(1)
            .then((r) => r[0] ?? null)
        : null;

      return formatResult({
        active: sub.status === "active",
        status: sub.status,
        plan: plan?.name ?? null,
        startDate: sub.startDate,
        endDate: sub.endDate,
        trialEnd: sub.trialEnd,
      });
    }
  );
}
