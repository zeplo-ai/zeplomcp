import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { db } from "../db.js";
import {
  automations,
  automationNodes,
  automationEdges,
  automationExecutions,
  automationExecutionLogs,
} from "@shared/schema";
import { eq, desc, and, sql } from "drizzle-orm";
import { formatResult } from "../utils/formatters.js";
import { paginateTable } from "../utils/pagination.js";

export function registerAutomationTools(server: McpServer) {
  server.tool(
    "automation_list",
    "List automation flows with status",
    {
      channelId: z.string().optional().describe("Filter by channel ID"),
      status: z.string().optional().describe("Filter by status: active, inactive, paused"),
      page: z.number().optional().default(1).describe("Page number"),
      limit: z.number().optional().default(20).describe("Items per page"),
    },
    async ({ channelId, status, page = 1, limit = 20 }) => {
      const conditions: any[] = [];
      if (channelId) conditions.push(eq(automations.channelId, channelId));
      if (status) conditions.push(eq(automations.status, status));

      const where = conditions.length > 0 ? and(...conditions) : undefined;
      return paginateTable(automations, where, {
        page,
        limit,
        orderBy: desc(automations.createdAt),
      });
    }
  );

  server.tool(
    "automation_get",
    "Get automation details including nodes and edges",
    {
      id: z.string().describe("Automation ID"),
    },
    async ({ id }) => {
      const [automation] = await db
        .select()
        .from(automations)
        .where(eq(automations.id, id))
        .limit(1);

      if (!automation) {
        throw new Error(`Automation not found: ${id}`);
      }

      const nodes = await db
        .select()
        .from(automationNodes)
        .where(eq(automationNodes.automationId, id));

      const edges = await db
        .select()
        .from(automationEdges)
        .where(eq(automationEdges.automationId, id));

      return formatResult({
        ...automation,
        nodes,
        edges,
        nodeCount: nodes.length,
        edgeCount: edges.length,
      });
    }
  );

  server.tool(
    "automation_toggle",
    "Activate or deactivate an automation",
    {
      id: z.string().describe("Automation ID"),
      status: z.enum(["active", "inactive", "paused"]).describe("New status"),
    },
    async ({ id, status }) => {
      const [updated] = await db
        .update(automations)
        .set({ status, updatedAt: new Date() })
        .where(eq(automations.id, id))
        .returning();

      if (!updated) {
        throw new Error(`Automation not found: ${id}`);
      }

      return formatResult({ success: true, automation: updated });
    }
  );

  server.tool(
    "automation_execute",
    "Trigger an automation execution for a contact",
    {
      automationId: z.string().describe("Automation ID to execute"),
      contactId: z.string().describe("Contact ID to execute for"),
      conversationId: z.string().optional().describe("Optional conversation ID"),
    },
    async ({ automationId, contactId, conversationId }) => {
      const [automation] = await db
        .select()
        .from(automations)
        .where(eq(automations.id, automationId))
        .limit(1);

      if (!automation) {
        throw new Error(`Automation not found: ${automationId}`);
      }

      if (automation.status !== "active") {
        throw new Error(`Automation is not active (current: ${automation.status})`);
      }

      const [execution] = await db
        .insert(automationExecutions)
        .values({
          automationId,
          contactId,
          conversationId: conversationId ?? null,
          status: "pending",
        })
        .returning();

      await db
        .update(automations)
        .set({
          executionCount: sql`${automations.executionCount} + 1`,
          lastExecutedAt: new Date(),
        })
        .where(eq(automations.id, automationId));

      return formatResult({
        success: true,
        message: "Automation execution triggered",
        execution,
      });
    }
  );

  server.tool(
    "automation_executions",
    "Get execution history for an automation",
    {
      automationId: z.string().describe("Automation ID"),
      status: z.string().optional().describe("Filter by execution status"),
      limit: z.number().optional().default(20).describe("Max results"),
    },
    async ({ automationId, status, limit = 20 }) => {
      const conditions: any[] = [eq(automationExecutions.automationId, automationId)];
      if (status) conditions.push(eq(automationExecutions.status, status));

      const executions = await db
        .select()
        .from(automationExecutions)
        .where(and(...conditions))
        .orderBy(desc(automationExecutions.createdAt))
        .limit(limit);

      return formatResult({ automationId, count: executions.length, executions });
    }
  );
}
