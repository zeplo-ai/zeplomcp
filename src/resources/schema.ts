import type { ToolContext } from "../types.js";

const TABLE_NAMES = [
  "users", "contacts", "campaigns", "campaign_recipients", "channels",
  "templates", "conversations", "messages", "automations", "automation_nodes",
  "automation_edges", "automation_executions", "automation_execution_logs",
  "chatbots", "training_data", "knowledge_categories", "knowledge_articles",
  "plans", "subscriptions", "transactions", "analytics", "webhook_configs",
  "message_queue", "groups", "notifications", "sent_notifications",
  "support_tickets", "ticket_messages", "sites", "client_api_keys",
  "client_api_usage_logs", "client_webhooks", "panel_config", "session",
];

export async function getSchemaMetadata(_ctx: ToolContext): Promise<object> {
  return {
    databaseType: "PostgreSQL",
    orm: "Drizzle ORM",
    tables: TABLE_NAMES,
    totalTables: TABLE_NAMES.length,
    note: "Schema metadata via REST API returns table names only. Use DATABASE_URL for full column info.",
  };
}
