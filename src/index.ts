#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { registerAllTools } from "./tools/index.js";
import { registerAllResources } from "./resources/index.js";
import { apiClient } from "./api-client.js";
import "dotenv/config";

const isApiMode = apiClient.isConfigured;
const isDbMode = !!process.env.DATABASE_URL;

if (!isApiMode && !isDbMode) {
  console.error(
    "[Zeplo MCP] Configure either DATABASE_URL (direct DB) or API_BASE_URL + API_KEY + API_SECRET (REST API)"
  );
  process.exit(1);
}

async function main() {
  const mode = isApiMode ? "REST API" : "Database";
  const server = new McpServer({
    name: "zeplo-whatsapp-marketing",
    version: "1.0.0",
  });

  if (isDbMode) {
    const { initDatabase } = await import("./db.js");
    await initDatabase();
  }

  registerAllTools(server, { isApiMode });
  registerAllResources(server, { isApiMode });

  const transport = new StdioServerTransport();
  await server.connect(transport);

  console.error(`[Zeplo MCP] Server started (${mode} mode) via stdio`);

  process.on("SIGINT", async () => {
    console.error("[Zeplo MCP] Shutting down...");
    if (isDbMode) {
      const { closeDatabase } = await import("./db.js");
      await closeDatabase();
    }
    process.exit(0);
  });

  process.on("SIGTERM", async () => {
    console.error("[Zeplo MCP] Shutting down...");
    if (isDbMode) {
      const { closeDatabase } = await import("./db.js");
      await closeDatabase();
    }
    process.exit(0);
  });
}

main().catch((err) => {
  console.error("[Zeplo MCP] Fatal error starting server:", err);
  process.exit(1);
});
