# @zeplo/mcp-server

MCP server for the Zeplo WhatsApp Marketing Platform. Exposes campaigns, contacts, conversations, analytics, and more as tools for AI assistants.

## Setup

```bash
cd packages/zeplo-mcp-server
npm install
npm run build
```

## Configuration

Create a `.env` file or set environment variables:

```env
DATABASE_URL=postgresql://user:password@localhost:5432/whatsapp
```

## Usage with Claude Code

Add to your project's `.claude/settings.json`:

```json
{
  "mcpServers": {
    "zeplo": {
      "command": "node",
      "args": ["/path/to/wa-automation/packages/zeplo-mcp-server/dist/index.js"],
      "env": {
        "DATABASE_URL": "postgresql://user:password@localhost:5432/whatsapp"
      }
    }
  }
}
```

Or via CLI:

```bash
claude mcp add zeplo -e DATABASE_URL=postgresql://user:pass@localhost:5432/whatsapp -- node /path/to/wa-automation/packages/zeplo-mcp-server/dist/index.js
```

## Available Tools (43)

| Category | Tools |
|---|---|
| **System** | `system_health`, `system_plans`, `system_subscription_status` |
| **Channels** | `channel_list`, `channel_get`, `channel_health` |
| **Contacts** | `contact_list`, `contact_get`, `contact_create`, `contact_update`, `contact_delete`, `contact_search` |
| **Templates** | `template_list`, `template_get`, `template_sync_status` |
| **Campaigns** | `campaign_list`, `campaign_get`, `campaign_create`, `campaign_update_status`, `campaign_delete`, `campaign_analytics` |
| **Conversations** | `conversation_list`, `conversation_get`, `conversation_close`, `conversation_assign`, `conversation_messages` |
| **Messages** | `message_get`, `message_send_text`, `message_send_template`, `message_stats` |
| **Analytics** | `analytics_dashboard`, `analytics_messages`, `analytics_campaigns`, `analytics_export` |
| **Automations** | `automation_list`, `automation_get`, `automation_toggle`, `automation_execute`, `automation_executions` |
| **Chatbots** | `chatbot_list`, `chatbot_get`, `chatbot_train`, `chatbot_training_data` |

## Resources

- `zeplo://schema` - Database schema metadata
- `zeplo://plans` - Available subscription plans
- `zeplo://api-endpoints` - REST API endpoint catalog

## Development

```bash
npm run dev    # Run with tsx (no build needed)
npm run build  # Build for production
npm start      # Run built version
```
