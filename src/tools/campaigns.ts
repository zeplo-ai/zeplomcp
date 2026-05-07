import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { db } from "../db.js";
import { campaigns, campaignRecipients } from "@shared/schema";
import { eq, desc, and, sql } from "drizzle-orm";
import { formatResult } from "../utils/formatters.js";
import { paginateTable } from "../utils/pagination.js";
import { withDryRun } from "../utils/validation.js";

export function registerCampaignTools(server: McpServer) {
  server.tool(
    "campaign_list",
    "List all campaigns with status, delivery stats, and filtering",
    {
      channelId: z.string().optional().describe("Filter by channel ID"),
      status: z.string().optional().describe("Filter by status: draft, scheduled, active, paused, completed"),
      page: z.number().optional().default(1).describe("Page number"),
      limit: z.number().optional().default(10).describe("Items per page"),
    },
    async ({ channelId, status, page = 1, limit = 10 }) => {
      const conditions: any[] = [];
      if (channelId) conditions.push(eq(campaigns.channelId, channelId));
      if (status) conditions.push(eq(campaigns.status, status));

      const where = conditions.length > 0 ? and(...conditions) : undefined;
      return paginateTable(campaigns, where, {
        page,
        limit,
        orderBy: desc(campaigns.createdAt),
      });
    }
  );

  server.tool(
    "campaign_get",
    "Get detailed campaign info including delivery breakdown",
    {
      id: z.string().describe("Campaign ID"),
    },
    async ({ id }) => {
      const [campaign] = await db
        .select()
        .from(campaigns)
        .where(eq(campaigns.id, id))
        .limit(1);

      if (!campaign) {
        throw new Error(`Campaign not found: ${id}`);
      }

      const recipientStats = await db
        .select({
          status: campaignRecipients.status,
          count: sql<number>`count(*)::int`,
        })
        .from(campaignRecipients)
        .where(eq(campaignRecipients.campaignId, id))
        .groupBy(campaignRecipients.status);

      return formatResult({
        ...campaign,
        recipientBreakdown: recipientStats,
      });
    }
  );

  server.tool(
    "campaign_create",
    "Create a new campaign",
    {
      channelId: z.string().describe("Channel ID"),
      name: z.string().describe("Campaign name"),
      description: z.string().optional().describe("Campaign description"),
      campaignType: z.enum(["contacts", "csv", "api"]).describe("Campaign type"),
      type: z.enum(["marketing", "transactional"]).describe("Message type"),
      apiType: z.enum(["cloud_api", "mm_lite"]).describe("API type"),
      templateId: z.string().describe("Template ID to use"),
      templateName: z.string().describe("Template name"),
      templateLanguage: z.string().optional().default("en_US").describe("Template language"),
      contactGroups: z.array(z.string()).optional().describe("Target contact groups"),
      scheduledAt: z.string().nullable().optional().describe("ISO datetime for scheduling"),
      status: z.string().optional().default("draft").describe("Initial status"),
      dryRun: z.boolean().optional().default(false).describe("Validate without creating"),
    },
    async (params) => {
      return withDryRun(params, async (data) => {
        const [created] = await db
          .insert(campaigns)
          .values({
            channelId: data.channelId,
            name: data.name,
            description: data.description,
            campaignType: data.campaignType,
            type: data.type,
            apiType: data.apiType,
            templateId: data.templateId,
            templateName: data.templateName,
            templateLanguage: data.templateLanguage ?? "en_US",
            contactGroups: data.contactGroups ?? [],
            scheduledAt: data.scheduledAt ? new Date(data.scheduledAt) : null,
            status: data.status ?? "draft",
          })
          .returning();
        return created;
      });
    }
  );

  server.tool(
    "campaign_update_status",
    "Update campaign status (start, pause, resume, complete)",
    {
      id: z.string().describe("Campaign ID"),
      status: z.enum(["draft", "scheduled", "active", "paused", "completed"]).describe("New status"),
    },
    async ({ id, status }) => {
      const updates: Record<string, any> = { status, updatedAt: new Date() };
      if (status === "completed") updates.completedAt = new Date();

      const [updated] = await db
        .update(campaigns)
        .set(updates)
        .where(eq(campaigns.id, id))
        .returning();

      if (!updated) {
        throw new Error(`Campaign not found: ${id}`);
      }

      return formatResult(updated);
    }
  );

  server.tool(
    "campaign_delete",
    "Delete a campaign",
    {
      id: z.string().describe("Campaign ID to delete"),
    },
    async ({ id }) => {
      const [deleted] = await db
        .delete(campaigns)
        .where(eq(campaigns.id, id))
        .returning({ id: campaigns.id, name: campaigns.name });

      if (!deleted) {
        throw new Error(`Campaign not found: ${id}`);
      }

      return formatResult({ success: true, deleted });
    }
  );

  server.tool(
    "campaign_analytics",
    "Get detailed delivery analytics for a campaign",
    {
      id: z.string().describe("Campaign ID"),
    },
    async ({ id }) => {
      const [campaign] = await db
        .select({
          id: campaigns.id,
          name: campaigns.name,
          status: campaigns.status,
          recipientCount: campaigns.recipientCount,
          sentCount: campaigns.sentCount,
          deliveredCount: campaigns.deliveredCount,
          readCount: campaigns.readCount,
          repliedCount: campaigns.repliedCount,
          failedCount: campaigns.failedCount,
        })
        .from(campaigns)
        .where(eq(campaigns.id, id))
        .limit(1);

      if (!campaign) {
        throw new Error(`Campaign not found: ${id}`);
      }

      const total = campaign.recipientCount || 0;
      const sent = campaign.sentCount || 0;
      const delivered = campaign.deliveredCount || 0;
      const read = campaign.readCount || 0;

      return formatResult({
        ...campaign,
        deliveryRate: total > 0 ? ((delivered / total) * 100).toFixed(2) + "%" : "0%",
        readRate: sent > 0 ? ((read / sent) * 100).toFixed(2) + "%" : "0%",
        failureRate: total > 0 ? (((campaign.failedCount || 0) / total) * 100).toFixed(2) + "%" : "0%",
      });
    }
  );
}
