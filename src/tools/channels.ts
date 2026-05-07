import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { db } from "../db.js";
import { channels } from "@shared/schema";
import { eq, desc, sql, and, like } from "drizzle-orm";
import { formatResult } from "../utils/formatters.js";
import { paginateTable } from "../utils/pagination.js";

export function registerChannelTools(server: McpServer) {
  server.tool(
    "channel_list",
    "List all connected WhatsApp channels with health status",
    {
      isActive: z.boolean().optional().describe("Filter by active status"),
      page: z.number().optional().default(1).describe("Page number"),
      limit: z.number().optional().default(20).describe("Items per page"),
    },
    async ({ isActive, page = 1, limit = 20 }) => {
      const conditions = isActive !== undefined
        ? eq(channels.isActive, isActive)
        : undefined;

      return paginateTable(channels, conditions, {
        page,
        limit,
        orderBy: desc(channels.createdAt),
      });
    }
  );

  server.tool(
    "channel_get",
    "Get detailed information about a specific WhatsApp channel",
    {
      id: z.string().describe("Channel ID"),
    },
    async ({ id }) => {
      const [channel] = await db
        .select({
          id: channels.id,
          name: channels.name,
          phoneNumberId: channels.phoneNumberId,
          phoneNumber: channels.phoneNumber,
          whatsappBusinessAccountId: channels.whatsappBusinessAccountId,
          isActive: channels.isActive,
          healthStatus: channels.healthStatus,
          lastHealthCheck: channels.lastHealthCheck,
          healthDetails: channels.healthDetails,
          connectionMethod: channels.connectionMethod,
          createdAt: channels.createdAt,
          updatedAt: channels.updatedAt,
        })
        .from(channels)
        .where(eq(channels.id, id))
        .limit(1);

      if (!channel) {
        throw new Error(`Channel not found: ${id}`);
      }

      return formatResult(channel);
    }
  );

  server.tool(
    "channel_health",
    "Get health diagnostics for a specific WhatsApp channel",
    {
      id: z.string().describe("Channel ID"),
    },
    async ({ id }) => {
      const [channel] = await db
        .select({
          id: channels.id,
          name: channels.name,
          healthStatus: channels.healthStatus,
          lastHealthCheck: channels.lastHealthCheck,
          healthDetails: channels.healthDetails,
          isActive: channels.isActive,
        })
        .from(channels)
        .where(eq(channels.id, id))
        .limit(1);

      if (!channel) {
        throw new Error(`Channel not found: ${id}`);
      }

      return formatResult({
        channelId: channel.id,
        channelName: channel.name,
        isActive: channel.isActive,
        healthStatus: channel.healthStatus,
        lastHealthCheck: channel.lastHealthCheck,
        details: channel.healthDetails,
      });
    }
  );
}
