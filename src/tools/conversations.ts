import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { ToolContext } from "../types.js";

export function registerConversationTools(server: McpServer, _ctx: ToolContext) {
  // Conversation management is handled through the web dashboard
  // API v1 provides message history via message_history tool
}
