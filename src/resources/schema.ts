import { db } from "../db.js";
import { sql } from "drizzle-orm";

export async function getSchemaMetadata(): Promise<object> {
  const tables = [
    "users",
    "contacts",
    "campaigns",
    "campaign_recipients",
    "channels",
    "templates",
    "conversations",
    "messages",
    "automations",
    "automation_nodes",
    "automation_edges",
    "automation_executions",
    "automation_execution_logs",
    "chatbots",
    "training_data",
    "knowledge_categories",
    "knowledge_articles",
    "plans",
    "subscriptions",
    "transactions",
    "analytics",
    "webhook_configs",
    "message_queue",
    "groups",
    "notifications",
    "sent_notifications",
    "support_tickets",
    "ticket_messages",
    "sites",
    "client_api_keys",
    "client_api_usage_logs",
    "client_webhooks",
    "panel_config",
    "session",
  ];

  const tableInfo: Record<string, any> = {};

  for (const table of tables) {
    try {
      const columns = await db.execute(sql`
        SELECT column_name, data_type, is_nullable, column_default
        FROM information_schema.columns
        WHERE table_name = ${table}
        ORDER BY ordinal_position
      `);
      tableInfo[table] = columns.rows;
    } catch {
      tableInfo[table] = { error: "Could not fetch columns" };
    }
  }

  return {
    databaseType: "PostgreSQL",
    orm: "Drizzle ORM",
    tables: tableInfo,
    totalTables: tables.length,
  };
}
