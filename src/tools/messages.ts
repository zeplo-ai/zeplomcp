import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { ToolContext } from "../types.js";
import { apiClient } from "../api-client.js";
import { formatResult } from "../utils/formatters.js";

export function registerMessageTools(server: McpServer, _ctx: ToolContext) {
  server.tool(
    "message_send_template",
    "Send a WhatsApp template message to a phone number",
    {
      to: z.string().describe("Recipient phone number with country code"),
      templateName: z.string().describe("WhatsApp template name"),
      language: z.string().optional().default("en_US").describe("Template language code"),
      components: z.array(z.any()).optional().describe("Template components (header, body, button params)"),
    },
    async ({ ...data }) => {
      const result = await apiClient.sendTemplateMessage(data);
      return formatResult(result);
    }
  );

  server.tool(
    "message_send_reply",
    "Send a reply text message (within 24-hour customer service window)",
    {
      to: z.string().describe("Recipient phone number"),
      text: z.string().describe("Message text"),
    },
    async ({ ...data }) => {
      const result = await apiClient.sendReplyMessage(data);
      return formatResult(result);
    }
  );

  server.tool(
    "message_status",
    "Get the delivery status of a message",
    {
      messageId: z.string().describe("Message ID to check"),
    },
    async ({ messageId }) => {
      const result = await apiClient.getMessageStatus(messageId);
      return formatResult(result);
    }
  );

  server.tool(
    "message_history",
    "Get message history for a contact by phone number",
    {
      phone: z.string().describe("Contact phone number"),
    },
    async ({ phone }) => {
      const result = await apiClient.getContactMessages(phone);
      return formatResult(result);
    }
  );
}
