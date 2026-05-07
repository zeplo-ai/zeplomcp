import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { ToolContext } from "../types.js";
import { apiClient } from "../api-client.js";
import { formatResult } from "../utils/formatters.js";

export function registerTemplateTools(server: McpServer, _ctx: ToolContext) {
  server.tool(
    "template_list",
    "List WhatsApp message templates",
    {},
    async () => {
      const result = await apiClient.listTemplates();
      return formatResult(result);
    }
  );
}
