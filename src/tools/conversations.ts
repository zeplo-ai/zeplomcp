import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { db } from "../db.js";
import { conversations, messages } from "@shared/schema";
import { eq, desc, and, sql } from "drizzle-orm";
import { formatResult } from "../utils/formatters.js";
import { paginateTable } from "../utils/pagination.js";

export function registerConversationTools(server: McpServer) {
  server.tool(
    "conversation_list",
    "List conversations with status, channel, and assignee filtering",
    {
      channelId: z.string().optional().describe("Filter by channel ID"),
      status: z.string().optional().describe("Filter by status: open, closed, assigned, pending"),
      assignedTo: z.string().optional().describe("Filter by assigned user ID"),
      page: z.number().optional().default(1).describe("Page number"),
      limit: z.number().optional().default(20).describe("Items per page"),
    },
    async ({ channelId, status, assignedTo, page = 1, limit = 20 }) => {
      const conditions: any[] = [];
      if (channelId) conditions.push(eq(conversations.channelId, channelId));
      if (status) conditions.push(eq(conversations.status, status));
      if (assignedTo) conditions.push(eq(conversations.assignedTo, assignedTo));

      const where = conditions.length > 0 ? and(...conditions) : undefined;
      return paginateTable(conversations, where, {
        page,
        limit,
        orderBy: desc(conversations.lastMessageAt),
      });
    }
  );

  server.tool(
    "conversation_get",
    "Get conversation details with contact info",
    {
      id: z.string().describe("Conversation ID"),
    },
    async ({ id }) => {
      const [conversation] = await db
        .select()
        .from(conversations)
        .where(eq(conversations.id, id))
        .limit(1);

      if (!conversation) {
        throw new Error(`Conversation not found: ${id}`);
      }

      return formatResult(conversation);
    }
  );

  server.tool(
    "conversation_close",
    "Close a conversation",
    {
      id: z.string().describe("Conversation ID to close"),
    },
    async ({ id }) => {
      const [updated] = await db
        .update(conversations)
        .set({ status: "closed", updatedAt: new Date() })
        .where(eq(conversations.id, id))
        .returning();

      if (!updated) {
        throw new Error(`Conversation not found: ${id}`);
      }

      return formatResult({ success: true, conversation: updated });
    }
  );

  server.tool(
    "conversation_assign",
    "Assign a conversation to a team member",
    {
      id: z.string().describe("Conversation ID"),
      userId: z.string().describe("User ID to assign to"),
    },
    async ({ id, userId }) => {
      const [updated] = await db
        .update(conversations)
        .set({ assignedTo: userId, status: "assigned", updatedAt: new Date() })
        .where(eq(conversations.id, id))
        .returning();

      if (!updated) {
        throw new Error(`Conversation not found: ${id}`);
      }

      return formatResult({ success: true, conversation: updated });
    }
  );

  server.tool(
    "conversation_messages",
    "Get messages for a conversation (paginated)",
    {
      conversationId: z.string().describe("Conversation ID"),
      page: z.number().optional().default(1).describe("Page number"),
      limit: z.number().optional().default(50).describe("Messages per page"),
    },
    async ({ conversationId, page = 1, limit = 50 }) => {
      const safeLimit = Math.min(100, limit);
      const offset = (page - 1) * safeLimit;

      const [countResult] = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(messages)
        .where(eq(messages.conversationId, conversationId));

      const total = countResult?.count ?? 0;
      const data = await db
        .select()
        .from(messages)
        .where(eq(messages.conversationId, conversationId))
        .orderBy(desc(messages.createdAt))
        .limit(safeLimit)
        .offset(offset);

      return formatResult({
        data,
        total,
        page,
        limit: safeLimit,
        totalPages: Math.ceil(total / safeLimit),
      });
    }
  );
}
