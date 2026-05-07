import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { db } from "../db.js";
import { templates } from "@shared/schema";
import { eq, desc, and } from "drizzle-orm";
import { formatResult } from "../utils/formatters.js";
import { paginateTable } from "../utils/pagination.js";

export function registerTemplateTools(server: McpServer) {
  server.tool(
    "template_list",
    "List WhatsApp message templates with status filtering",
    {
      channelId: z.string().optional().describe("Filter by channel ID"),
      status: z.string().optional().describe("Filter by status: draft, pending, approved, rejected"),
      category: z.string().optional().describe("Filter by category: marketing, utility, authentication"),
      page: z.number().optional().default(1).describe("Page number"),
      limit: z.number().optional().default(20).describe("Items per page"),
    },
    async ({ channelId, status, category, page = 1, limit = 20 }) => {
      const conditions: any[] = [];
      if (channelId) conditions.push(eq(templates.channelId, channelId));
      if (status) conditions.push(eq(templates.status, status));
      if (category) conditions.push(eq(templates.category, category));

      const where = conditions.length > 0 ? and(...conditions) : undefined;
      return paginateTable(templates, where, {
        page,
        limit,
        orderBy: desc(templates.createdAt),
      });
    }
  );

  server.tool(
    "template_get",
    "Get template details including body, parameters, and approval status",
    {
      id: z.string().describe("Template ID"),
    },
    async ({ id }) => {
      const [template] = await db
        .select()
        .from(templates)
        .where(eq(templates.id, id))
        .limit(1);

      if (!template) {
        throw new Error(`Template not found: ${id}`);
      }

      return formatResult(template);
    }
  );

  server.tool(
    "template_sync_status",
    "Check template approval status from the database",
    {
      channelId: z.string().describe("Channel ID to check templates for"),
    },
    async ({ channelId }) => {
      const allTemplates = await db
        .select({
          id: templates.id,
          name: templates.name,
          status: templates.status,
          category: templates.category,
          language: templates.language,
          whatsappTemplateId: templates.whatsappTemplateId,
          rejectionReason: templates.rejectionReason,
        })
        .from(templates)
        .where(eq(templates.channelId, channelId))
        .orderBy(desc(templates.createdAt));

      const byStatus = allTemplates.reduce(
        (acc, t) => {
          const s = t.status ?? "unknown";
          acc[s] = (acc[s] ?? 0) + 1;
          return acc;
        },
        {} as Record<string, number>
      );

      return formatResult({
        channelId,
        total: allTemplates.length,
        byStatus,
        templates: allTemplates,
      });
    }
  );
}
