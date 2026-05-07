import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { ToolContext } from "../types.js";
import { getSchemaMetadata } from "./schema.js";
import { getPlansData } from "./plans.js";
import { getApiEndpoints } from "./api-endpoints.js";

export function registerAllResources(server: McpServer, ctx: ToolContext) {
  server.resource(
    "schema",
    "zeplo://schema",
    { description: "Database schema metadata with all table definitions" },
    async (uri) => ({
      contents: [
        {
          uri: uri.href,
          mimeType: "application/json",
          text: JSON.stringify(await getSchemaMetadata(ctx), null, 2),
        },
      ],
    })
  );

  server.resource(
    "plans",
    "zeplo://plans",
    { description: "Available subscription plans and features" },
    async (uri) => ({
      contents: [
        {
          uri: uri.href,
          mimeType: "application/json",
          text: JSON.stringify(await getPlansData(ctx), null, 2),
        },
      ],
    })
  );

  server.resource(
    "api-endpoints",
    "zeplo://api-endpoints",
    { description: "Complete list of REST API endpoints" },
    async (uri) => ({
      contents: [
        {
          uri: uri.href,
          mimeType: "application/json",
          text: JSON.stringify(getApiEndpoints(), null, 2),
        },
      ],
    })
  );

  console.error("[Zeplo MCP] All resources registered");
}
