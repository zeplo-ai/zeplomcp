import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { db } from "../db.js";
import { messages, conversations } from "@shared/schema";
import { eq, desc, and, sql, gte, lte } from "drizzle-orm";
import { formatResult } from "../utils/formatters.js";

export function registerMessageTools(server: McpServer) {
  server.tool(
    "message_get",
    "Get a single message by ID",
    {
      id: z.string().describe("Message ID"),
    },
    async ({ id }) => {
      const [message] = await db
        .select()
        .from(messages)
        .where(eq(messages.id, id))
        .limit(1);

      if (!message) {
        throw new Error(`Message not found: ${id}`);
      }

      return formatResult(message);
    }
  );

  server.tool(
    "message_send_text",
    "Record a text message sent to a conversation",
    {
      conversationId: z.string().describe("Conversation ID"),
      content: z.string().describe("Message text content"),
      senderType: z.enum(["agent", "user", "system"]).optional().default("agent").describe("Who is sending"),
      dryRun: z.boolean().optional().default(false).describe("Validate without writing"),
    },
    async (params) => {
      if (params.dryRun) {
        return {
          content: [
            {
              type: "text" as const,
              text: JSON.stringify(
                { success: true, dryRun: true, message: "Message validated but not sent", wouldSend: params },
                null,
                2
              ),
            },
          ],
        };
      }

      const [conversation] = await db
        .select()
        .from(conversations)
        .where(eq(conversations.id, params.conversationId))
        .limit(1);

      if (!conversation) {
        throw new Error(`Conversation not found: ${params.conversationId}`);
      }

      const [message] = await db
        .insert(messages)
        .values({
          conversationId: params.conversationId,
          content: params.content,
          type: "text",
          direction: "outbound",
          status: "sent",
          senderType: params.senderType ?? "agent",
        })
        .returning();

      await db
        .update(conversations)
        .set({
          lastMessageText: params.content,
          lastMessageAt: new Date(),
          updatedAt: new Date(),
        })
        .where(eq(conversations.id, params.conversationId));

      return formatResult(message);
    }
  );

  server.tool(
    "message_send_template",
    "Record a template message sent to a conversation",
    {
      conversationId: z.string().describe("Conversation ID"),
      templateName: z.string().describe("WhatsApp template name"),
      templateLanguage: z.string().optional().default("en_US").describe("Template language"),
      templateParams: z.record(z.string()).optional().describe("Template parameter values"),
      dryRun: z.boolean().optional().default(false).describe("Validate without writing"),
    },
    async (params) => {
      if (params.dryRun) {
        return {
          content: [
            {
              type: "text" as const,
              text: JSON.stringify(
                { success: true, dryRun: true, message: "Template message validated but not sent", wouldSend: params },
                null,
                2
              ),
            },
          ],
        };
      }

      const [message] = await db
        .insert(messages)
        .values({
          conversationId: params.conversationId,
          content: JSON.stringify({
            templateName: params.templateName,
            language: params.templateLanguage,
            params: params.templateParams,
          }),
          type: "template",
          direction: "outbound",
          status: "sent",
          senderType: "agent",
        })
        .returning();

      return formatResult(message);
    }
  );

  server.tool(
    "message_stats",
    "Get message statistics for a time range",
    {
      channelId: z.string().optional().describe("Filter by channel"),
      startDate: z.string().optional().describe("Start date (ISO format)"),
      endDate: z.string().optional().describe("End date (ISO format)"),
    },
    async ({ channelId, startDate, endDate }) => {
      const conditions: any[] = [];
      if (startDate) conditions.push(gte(messages.createdAt, new Date(startDate)));
      if (endDate) conditions.push(lte(messages.createdAt, new Date(endDate)));

      const where = conditions.length > 0 ? and(...conditions) : undefined;

      const stats = await db
        .select({
          direction: messages.direction,
          status: messages.status,
          count: sql<number>`count(*)::int`,
        })
        .from(messages)
        .where(where)
        .groupBy(messages.direction, messages.status);

      return formatResult({
        period: { start: startDate, end: endDate },
        breakdown: stats,
        total: stats.reduce((sum, s) => sum + (s.count ?? 0), 0),
      });
    }
  );
}
