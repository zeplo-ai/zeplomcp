import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { registerSystemTools } from "./system.js";
import { registerChannelTools } from "./channels.js";
import { registerContactTools } from "./contacts.js";
import { registerTemplateTools } from "./templates.js";
import { registerCampaignTools } from "./campaigns.js";
import { registerConversationTools } from "./conversations.js";
import { registerMessageTools } from "./messages.js";
import { registerAnalyticsTools } from "./analytics.js";
import { registerAutomationTools } from "./automations.js";
import { registerChatbotTools } from "./chatbots.js";

export function registerAllTools(server: McpServer) {
  registerSystemTools(server);
  registerChannelTools(server);
  registerContactTools(server);
  registerTemplateTools(server);
  registerCampaignTools(server);
  registerConversationTools(server);
  registerMessageTools(server);
  registerAnalyticsTools(server);
  registerAutomationTools(server);
  registerChatbotTools(server);

  console.error("[Zeplo MCP] All tools registered");
}
