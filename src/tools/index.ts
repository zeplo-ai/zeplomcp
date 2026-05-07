import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { ToolContext } from "../types.js";
import { registerSystemTools } from "./system.js";
import { registerChannelTools } from "./channels.js";
import { registerContactTools } from "./contacts.js";
import { registerTemplateTools } from "./templates.js";
import { registerCampaignTools } from "./campaigns.js";
import { registerConversationTools } from "./conversations.js";
import { registerMessageTools } from "./messages.js";
import { registerWebhookTools } from "./webhooks.js";
import { registerAnalyticsTools } from "./analytics.js";
import { registerAutomationTools } from "./automations.js";
import { registerChatbotTools } from "./chatbots.js";

export function registerAllTools(server: McpServer, ctx: ToolContext) {
  registerSystemTools(server, ctx);
  registerChannelTools(server, ctx);
  registerContactTools(server, ctx);
  registerTemplateTools(server, ctx);
  registerCampaignTools(server, ctx);
  registerConversationTools(server, ctx);
  registerMessageTools(server, ctx);
  registerWebhookTools(server, ctx);
  registerAnalyticsTools(server, ctx);
  registerAutomationTools(server, ctx);
  registerChatbotTools(server, ctx);

  console.error("[Zeplo MCP] All tools registered");
}
