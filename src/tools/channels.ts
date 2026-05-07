import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { ToolContext } from "../types.js";
import { apiClient } from "../api-client.js";
import { formatResult } from "../utils/formatters.js";

export function registerChannelTools(server: McpServer, _ctx: ToolContext) {
  server.tool(
    "channel_info",
    "Get current account and API key details including usage",
    {},
    async () => {
      const [account, usage] = await Promise.all([
        apiClient.getAccount(),
        apiClient.getAccountUsage(),
      ]);
      return formatResult({ account, usage });
    }
  );
}
