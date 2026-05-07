import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { db } from "../db.js";
import {
  chatbots,
  trainingData,
  trainingSources,
  trainingChunks,
  trainingQaPairs,
  knowledgeCategories,
  knowledgeArticles,
  sites,
} from "@shared/schema";
import { eq, desc, and, sql } from "drizzle-orm";
import { formatResult } from "../utils/formatters.js";
import { paginateTable } from "../utils/pagination.js";

export function registerChatbotTools(server: McpServer) {
  server.tool(
    "chatbot_list",
    "List all configured chatbots",
    {
      page: z.number().optional().default(1).describe("Page number"),
      limit: z.number().optional().default(20).describe("Items per page"),
    },
    async ({ page = 1, limit = 20 }) => {
      return paginateTable(chatbots, undefined, {
        page,
        limit,
        orderBy: desc(chatbots.createdAt),
      });
    }
  );

  server.tool(
    "chatbot_get",
    "Get chatbot configuration and training data summary",
    {
      id: z.string().describe("Chatbot ID or UUID"),
    },
    async ({ id }) => {
      const [bot] = await db
        .select()
        .from(chatbots)
        .where(eq(chatbots.id, id))
        .limit(1);

      let chatbot = bot;
      if (!chatbot) {
        const [byUuid] = await db
          .select()
          .from(chatbots)
          .where(eq(chatbots.uuid, id))
          .limit(1);
        chatbot = byUuid;
      }

      if (!chatbot) {
        throw new Error(`Chatbot not found: ${id}`);
      }

      const [trainingCount] = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(trainingData)
        .where(eq(trainingData.chatbotId, chatbot.id));

      const [site] = chatbot.id
        ? await db
            .select()
            .from(sites)
            .where(eq(sites.chatbotId, chatbot.id))
            .limit(1)
            .then((r) => (r.length > 0 ? r : [null]))
        : [null];

      return formatResult({
        ...chatbot,
        trainingDataCount: trainingCount?.count ?? 0,
        site: site
          ? { id: site.id, domain: site.domain, isActive: site.isActive }
          : null,
      });
    }
  );

  server.tool(
    "chatbot_train",
    "Add training data to a chatbot's knowledge base",
    {
      chatbotId: z.string().describe("Chatbot ID"),
      type: z.enum(["text", "qa"]).describe("Training data type: text or qa"),
      content: z.string().describe("Training content (text body or Q&A JSON)"),
      title: z.string().optional().describe("Title for the training data"),
      dryRun: z.boolean().optional().default(false).describe("Validate without writing"),
    },
    async (params) => {
      if (params.dryRun) {
        return {
          content: [
            {
              type: "text" as const,
              text: JSON.stringify(
                { success: true, dryRun: true, message: "Training data validated", wouldTrain: params },
                null,
                2
              ),
            },
          ],
        };
      }

      const [chatbot] = await db
        .select()
        .from(chatbots)
        .where(eq(chatbots.id, params.chatbotId))
        .limit(1);

      if (!chatbot) {
        throw new Error(`Chatbot not found: ${params.chatbotId}`);
      }

      const [created] = await db
        .insert(trainingData)
        .values({
          chatbotId: params.chatbotId,
          type: params.type,
          content: params.content,
          title: params.title ?? "Added via MCP",
          status: "active",
        })
        .returning();

      return formatResult({
        success: true,
        message: "Training data added",
        data: created,
      });
    }
  );

  server.tool(
    "chatbot_training_data",
    "List training data for a chatbot",
    {
      chatbotId: z.string().describe("Chatbot ID"),
      type: z.string().optional().describe("Filter by type: text, qa, url, document"),
      limit: z.number().optional().default(20).describe("Max results"),
    },
    async ({ chatbotId, type, limit = 20 }) => {
      const conditions: any[] = [eq(trainingData.chatbotId, chatbotId)];
      if (type) conditions.push(eq(trainingData.type, type));

      const data = await db
        .select({
          id: trainingData.id,
          type: trainingData.type,
          title: trainingData.title,
          status: trainingData.status,
          createdAt: trainingData.createdAt,
        })
        .from(trainingData)
        .where(and(...conditions))
        .orderBy(desc(trainingData.createdAt))
        .limit(limit);

      return formatResult({ chatbotId, count: data.length, data });
    }
  );
}
