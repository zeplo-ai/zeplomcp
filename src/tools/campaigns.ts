import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { ToolContext } from "../types.js";
import { apiClient } from "../api-client.js";
import { formatResult } from "../utils/formatters.js";

export function registerCampaignTools(server: McpServer, _ctx: ToolContext) {
  server.tool(
    "campaign_list",
    "List campaigns",
    {},
    async () => {
      const result = await apiClient.listCampaigns();
      return formatResult(result);
    }
  );
}
