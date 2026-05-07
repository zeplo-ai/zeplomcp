import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { ToolContext } from "../types.js";
import { apiClient } from "../api-client.js";
import { formatResult } from "../utils/formatters.js";

export function registerSystemTools(server: McpServer, _ctx: ToolContext) {
  server.tool(
    "system_health",
    "Check API connectivity and authentication status",
    {},
    async () => {
      const start = Date.now();
      const account = await apiClient.getAccount();
      const latencyMs = Date.now() - start;
      return formatResult({
        status: "healthy",
        api: "connected",
        latencyMs,
        timestamp: new Date().toISOString(),
        account,
      });
    }
  );

  server.tool(
    "system_usage",
    "Get current API usage and rate limit status",
    {},
    async () => {
      const usage = await apiClient.getAccountUsage();
      return formatResult(usage);
    }
  );
}
