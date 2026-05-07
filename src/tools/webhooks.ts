import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { ToolContext } from "../types.js";
import { apiClient } from "../api-client.js";
import { formatResult } from "../utils/formatters.js";

export function registerWebhookTools(server: McpServer, _ctx: ToolContext) {
  server.tool(
    "webhook_list",
    "List all configured webhooks",
    {},
    async () => {
      const result = await apiClient.listWebhooks();
      return formatResult(result);
    }
  );

  server.tool(
    "webhook_create",
    "Create a new webhook endpoint",
    {
      url: z.string().describe("Webhook URL to receive events"),
      events: z.array(z.string()).describe("Event types to subscribe to (e.g. message.received, message.sent, contact.created)"),
      active: z.boolean().optional().default(true).describe("Whether webhook is active"),
    },
    async ({ ...data }) => {
      const result = await apiClient.createWebhook(data);
      return formatResult(result);
    }
  );

  server.tool(
    "webhook_update",
    "Update a webhook configuration",
    {
      id: z.string().describe("Webhook ID"),
      url: z.string().optional().describe("New webhook URL"),
      events: z.array(z.string()).optional().describe("New event types"),
      active: z.boolean().optional().describe("Active status"),
    },
    async ({ id, ...data }) => {
      const filtered = Object.fromEntries(
        Object.entries(data).filter(([_, v]) => v !== undefined)
      );
      const result = await apiClient.updateWebhook(id, filtered);
      return formatResult(result);
    }
  );

  server.tool(
    "webhook_delete",
    "Delete a webhook",
    {
      id: z.string().describe("Webhook ID to delete"),
    },
    async ({ id }) => {
      const result = await apiClient.deleteWebhook(id);
      return formatResult(result);
    }
  );
}
