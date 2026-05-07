import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { registerAllTools } from "./tools/index.js";
import { registerAllResources } from "./resources/index.js";
import { initDatabase, closeDatabase } from "./db.js";
import "dotenv/config";

async function main() {
  const server = new McpServer({
    name: "zeplo-whatsapp-marketing",
    version: "1.0.0",
  });

  await initDatabase();
  registerAllTools(server);
  registerAllResources(server);

  const transport = new StdioServerTransport();
  await server.connect(transport);

  console.error("[Zeplo MCP] Server started and connected via stdio");

  process.on("SIGINT", async () => {
    console.error("[Zeplo MCP] Shutting down...");
    await closeDatabase();
    process.exit(0);
  });

  process.on("SIGTERM", async () => {
    console.error("[Zeplo MCP] Shutting down...");
    await closeDatabase();
    process.exit(0);
  });
}

main().catch((err) => {
  console.error("[Zeplo MCP] Fatal error starting server:", err);
  process.exit(1);
});
