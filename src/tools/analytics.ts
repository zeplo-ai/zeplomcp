import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { db } from "../db.js";
import { campaigns, contacts, messages, conversations, channels } from "@shared/schema";
import { eq, desc, sql, and, gte, lte } from "drizzle-orm";
import { formatResult } from "../utils/formatters.js";

export function registerAnalyticsTools(server: McpServer) {
  server.tool(
    "analytics_dashboard",
    "Get key dashboard metrics: messages, campaigns, contacts, conversations",
    {
      channelId: z.string().optional().describe("Filter by channel"),
      days: z.number().optional().default(30).describe("Lookback period in days"),
    },
    async ({ channelId, days = 30 }) => {
      const since = new Date();
      since.setDate(since.getDate() - days);

      const contactFilter = channelId
        ? and(gte(contacts.createdAt, since), eq(contacts.channelId, channelId))
        : gte(contacts.createdAt, since);
      const campaignFilter = channelId
        ? and(gte(campaigns.createdAt, since), eq(campaigns.channelId, channelId))
        : gte(campaigns.createdAt, since);

      const [newContacts] = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(contacts)
        .where(contactFilter);

      const [totalContacts] = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(contacts);

      const [activeCampaigns] = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(campaigns)
        .where(eq(campaigns.status, "active"));

      const [newCampaigns] = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(campaigns)
        .where(campaignFilter);

      const [openConversations] = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(conversations)
        .where(eq(conversations.status, "open"));

      const [totalChannels] = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(channels)
        .where(eq(channels.isActive, true));

      return formatResult({
        period: `${days} days`,
        contacts: {
          total: totalContacts.count,
          new: newContacts.count,
        },
        campaigns: {
          active: activeCampaigns.count,
          new: newCampaigns.count,
        },
        conversations: {
          open: openConversations.count,
        },
        channels: {
          active: totalChannels.count,
        },
      });
    }
  );

  server.tool(
    "analytics_messages",
    "Get daily message delivery statistics",
    {
      channelId: z.string().optional().describe("Filter by channel"),
      days: z.number().optional().default(30).describe("Lookback period"),
    },
    async ({ channelId, days = 30 }) => {
      const since = new Date();
      since.setDate(since.getDate() - days);

      const conditions: any[] = [gte(messages.createdAt, since)];
      if (channelId) {
        conditions.push(
          sql`${messages.conversationId} IN (SELECT id FROM ${conversations} WHERE channel_id = ${channelId})`
        );
      }

      const dailyStats = await db
        .select({
          date: sql<string>`date_trunc('day', ${messages.createdAt})::date::text`,
          direction: messages.direction,
          status: messages.status,
          count: sql<number>`count(*)::int`,
        })
        .from(messages)
        .where(and(...conditions))
        .groupBy(sql`date_trunc('day', ${messages.createdAt})`, messages.direction, messages.status)
        .orderBy(sql`date_trunc('day', ${messages.createdAt})`);

      return formatResult({
        period: `${days} days`,
        dailyStats,
      });
    }
  );

  server.tool(
    "analytics_campaigns",
    "Compare campaign performance metrics",
    {
      channelId: z.string().optional().describe("Filter by channel"),
      limit: z.number().optional().default(10).describe("Number of recent campaigns"),
    },
    async ({ channelId, limit = 10 }) => {
      const conditions: any[] = [];
      if (channelId) conditions.push(eq(campaigns.channelId, channelId));

      const where = conditions.length > 0 ? and(...conditions) : undefined;

      const recentCampaigns = await db
        .select({
          id: campaigns.id,
          name: campaigns.name,
          status: campaigns.status,
          type: campaigns.type,
          recipientCount: campaigns.recipientCount,
          sentCount: campaigns.sentCount,
          deliveredCount: campaigns.deliveredCount,
          readCount: campaigns.readCount,
          failedCount: campaigns.failedCount,
          createdAt: campaigns.createdAt,
        })
        .from(campaigns)
        .where(where)
        .orderBy(desc(campaigns.createdAt))
        .limit(limit);

      const enriched = recentCampaigns.map((c) => {
        const total = c.recipientCount || 0;
        const delivered = c.deliveredCount || 0;
        const read = c.readCount || 0;
        return {
          ...c,
          deliveryRate: total > 0 ? ((delivered / total) * 100).toFixed(1) + "%" : "N/A",
          readRate: total > 0 ? ((read / total) * 100).toFixed(1) + "%" : "N/A",
        };
      });

      return formatResult({ campaigns: enriched });
    }
  );

  server.tool(
    "analytics_export",
    "Export aggregated analytics data as structured JSON",
    {
      type: z.enum(["contacts", "campaigns", "messages"]).describe("Type of data to export"),
      channelId: z.string().optional().describe("Filter by channel"),
      startDate: z.string().optional().describe("Start date (ISO format)"),
      endDate: z.string().optional().describe("End date (ISO format)"),
    },
    async ({ type, channelId, startDate, endDate }) => {
      const conditions: any[] = [];

      if (type === "contacts") {
        if (channelId) conditions.push(eq(contacts.channelId, channelId));
        if (startDate) conditions.push(gte(contacts.createdAt, new Date(startDate)));
        if (endDate) conditions.push(lte(contacts.createdAt, new Date(endDate)));

        const data = await db
          .select()
          .from(contacts)
          .where(conditions.length > 0 ? and(...conditions) : undefined)
          .orderBy(desc(contacts.createdAt))
          .limit(1000);

        return formatResult({ type, count: data.length, data });
      }

      if (type === "campaigns") {
        if (channelId) conditions.push(eq(campaigns.channelId, channelId));
        if (startDate) conditions.push(gte(campaigns.createdAt, new Date(startDate)));
        if (endDate) conditions.push(lte(campaigns.createdAt, new Date(endDate)));

        const data = await db
          .select()
          .from(campaigns)
          .where(conditions.length > 0 ? and(...conditions) : undefined)
          .orderBy(desc(campaigns.createdAt))
          .limit(500);

        return formatResult({ type, count: data.length, data });
      }

      // messages
      if (startDate) conditions.push(gte(messages.createdAt, new Date(startDate)));
      if (endDate) conditions.push(lte(messages.createdAt, new Date(endDate)));

      const data = await db
        .select()
        .from(messages)
        .where(conditions.length > 0 ? and(...conditions) : undefined)
        .orderBy(desc(messages.createdAt))
        .limit(1000);

      return formatResult({ type, count: data.length, data });
    }
  );
}
