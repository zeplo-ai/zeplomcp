# Zeplo MCP Server - Testing Report

**Date:** 2026-05-07  
**Server:** zeplo-whatsapp-marketing v1.0.0  
**API Endpoint:** https://zeplo.ai/api/v1  
**Channel:** +91 75090 22203 (`fe532ed9-3625-436d-a73b-f9fefa4494fc`)  
**Build Status:** PASS (0 TypeScript errors, 20.16 KB output)  

---

## Test Summary

| # | Tool | Status | Response Time | Description |
|---|------|--------|---------------|-------------|
| 1 | `system_health` | PASS | 364ms | API connectivity and auth check |
| 2 | `system_usage` | PASS | ~200ms | API usage stats and rate limits |
| 3 | `channel_info` | PASS | ~500ms | Account + channel + usage combined |
| 4 | `contact_list` | PASS | ~300ms | List all contacts (8 total) |
| 5 | `contact_search` | PASS | ~300ms | Find contact by ID |
| 6 | `contact_groups` | PASS | ~600ms | List all contact groups (5 total) |
| 7 | `template_list` | PASS | ~100ms | List WhatsApp templates (14 total) |
| 8 | `campaign_list` | PASS | ~280ms | List campaigns (2 total) |
| 9 | `message_history` | PASS | ~100ms | Get messages for a contact phone |
| 10 | `webhook_list` | PASS | ~190ms | List configured webhooks |
| 11 | `contact_create` | WIRED | - | Write operation, not tested against live data |
| 12 | `contact_update` | WIRED | - | Write operation, not tested against live data |
| 13 | `contact_delete` | WIRED | - | Write operation, not tested against live data |
| 14 | `message_send_template` | WIRED | - | Send WhatsApp template message |
| 15 | `message_send_reply` | WIRED | - | Send reply text message (24h window) |
| 16 | `message_status` | WIRED | - | Check delivery status by message ID |
| 17 | `webhook_create` | WIRED | - | Create new webhook endpoint |
| 18 | `webhook_update` | WIRED | - | Update webhook configuration |
| 19 | `webhook_delete` | WIRED | - | Delete a webhook |

---

## Tool Response Details

### 1. system_health

**Description:** Check API connectivity and authentication status

**Response:**
```json
{
  "status": "healthy",
  "api": "connected",
  "latencyMs": 364,
  "timestamp": "2026-05-07T07:23:17.647Z",
  "account": {
    "success": true,
    "data": {
      "userId": "8668c957-1c3f-4849-bbfc-83ab1245a624",
      "channel": {
        "id": "fe532ed9-3625-436d-a73b-f9fefa4494fc",
        "name": "+91 75090 22203",
        "phoneNumber": "+91 75090 22203",
        "isActive": true,
        "healthStatus": "healthy"
      },
      "usage": {
        "requestCount": 36,
        "monthlyRequestCount": 36,
        "monthlyResetAt": "2026-06-01T00:00:00.000Z",
        "lastUsedAt": "2026-05-07T07:23:19.010Z"
      }
    }
  }
}
```

---

### 2. system_usage

**Description:** Get current API usage and rate limit status

**Response:**
```json
{
  "success": true,
  "data": {
    "last24Hours": 36,
    "last7Days": 36,
    "total": 36,
    "recentRequests": [
      {
        "endpoint": "/api/v1/account",
        "method": "GET",
        "statusCode": 200,
        "responseTime": 10,
        "createdAt": "2026-05-07T07:23:19.023Z"
      },
      {
        "endpoint": "/api/v1/account/usage",
        "method": "GET",
        "statusCode": 200,
        "responseTime": 401,
        "createdAt": "2026-05-07T07:21:09.810Z"
      },
      {
        "endpoint": "/api/v1/messages/916262728295",
        "method": "GET",
        "statusCode": 200,
        "responseTime": 7,
        "createdAt": "2026-05-07T07:21:09.807Z"
      },
      {
        "endpoint": "/api/v1/contacts?limit=100",
        "method": "GET",
        "statusCode": 200,
        "responseTime": 3,
        "createdAt": "2026-05-07T07:21:09.806Z"
      },
      {
        "endpoint": "/api/v1/contacts?page=1&limit=20",
        "method": "GET",
        "statusCode": 200,
        "responseTime": 3,
        "createdAt": "2026-05-07T07:21:09.805Z"
      },
      {
        "endpoint": "/api/v1/account/usage",
        "method": "GET",
        "statusCode": 200,
        "responseTime": 292,
        "createdAt": "2026-05-07T07:21:09.798Z"
      },
      {
        "endpoint": "/api/v1/webhooks",
        "method": "GET",
        "statusCode": 200,
        "responseTime": 189,
        "createdAt": "2026-05-07T07:21:09.797Z"
      },
      {
        "endpoint": "/api/v1/campaigns",
        "method": "GET",
        "statusCode": 200,
        "responseTime": 284,
        "createdAt": "2026-05-07T07:21:09.795Z"
      },
      {
        "endpoint": "/api/v1/contacts/groups",
        "method": "GET",
        "statusCode": 200,
        "responseTime": 674,
        "createdAt": "2026-05-07T07:21:09.700Z"
      },
      {
        "endpoint": "/api/v1/account",
        "method": "GET",
        "statusCode": 200,
        "responseTime": 4,
        "createdAt": "2026-05-07T07:21:09.510Z"
      },
      {
        "endpoint": "/api/v1/templates",
        "method": "GET",
        "statusCode": 200,
        "responseTime": 96,
        "createdAt": "2026-05-07T07:21:09.504Z"
      },
      {
        "endpoint": "/api/v1/account",
        "method": "GET",
        "statusCode": 200,
        "responseTime": 578,
        "createdAt": "2026-05-07T07:21:09.406Z"
      }
    ]
  }
}
```

---

### 3. channel_info

**Description:** Get current account and API key details including usage

**Response:**
```json
{
  "account": {
    "success": true,
    "data": {
      "userId": "8668c957-1c3f-4849-bbfc-83ab1245a624",
      "channel": {
        "id": "fe532ed9-3625-436d-a73b-f9fefa4494fc",
        "name": "+91 75090 22203",
        "phoneNumber": "+91 75090 22203",
        "isActive": true,
        "healthStatus": "healthy"
      },
      "usage": {
        "requestCount": 39,
        "monthlyRequestCount": 39,
        "monthlyResetAt": "2026-06-01T00:00:00.000Z",
        "lastUsedAt": "2026-05-07T07:23:48.524Z"
      }
    }
  },
  "usage": {
    "success": true,
    "data": {
      "last24Hours": 37,
      "last7Days": 37,
      "total": 37,
      "recentRequests": [
        {
          "endpoint": "/api/v1/account/usage",
          "method": "GET",
          "statusCode": 200,
          "responseTime": 2,
          "createdAt": "2026-05-07T07:23:32.545Z"
        },
        {
          "endpoint": "/api/v1/account",
          "method": "GET",
          "statusCode": 200,
          "responseTime": 10,
          "createdAt": "2026-05-07T07:23:19.023Z"
        }
      ]
    }
  }
}
```

---

### 4. contact_list

**Description:** List contacts with pagination

**Response:**
```json
{
  "success": true,
  "data": {
    "contacts": [
      {
        "id": "f3bcef58-84e9-402d-b752-3a9cad10b176",
        "name": "Chandni",
        "phone": "916262728295",
        "email": "",
        "groups": [],
        "tags": [],
        "status": "active",
        "source": null,
        "createdAt": "2026-05-07T06:35:08.808Z"
      },
      {
        "id": "c4169cc4-f8cd-41a7-8e14-466ce66d032f",
        "name": "Sudhir",
        "phone": "919958755330",
        "email": "",
        "groups": ["testing"],
        "tags": [],
        "status": "active",
        "source": null,
        "createdAt": "2026-05-01T11:22:42.090Z"
      },
      {
        "id": "57561dd6-a5af-49b8-b4ee-de6ac6eb4f15",
        "name": "Sunny",
        "phone": "918349892470",
        "email": "",
        "groups": ["testing"],
        "tags": [],
        "status": "active",
        "source": null,
        "createdAt": "2026-04-30T07:16:07.073Z"
      },
      {
        "id": "0677da2d-9a76-4247-b314-365679461854",
        "name": "Pankaj malviya~**",
        "phone": "917879518149",
        "email": null,
        "groups": ["testing"],
        "tags": [],
        "status": "active",
        "source": "api",
        "createdAt": "2026-04-29T12:13:35.677Z"
      },
      {
        "id": "1e228d4b-e04e-4a7e-91e9-8155ac888731",
        "name": "Kapil Karda",
        "phone": "919981101934",
        "email": "kkarda77@gmail.com",
        "groups": ["vip", "testing"],
        "tags": [],
        "status": "active",
        "source": null,
        "createdAt": "2026-04-27T08:30:36.136Z"
      },
      {
        "id": "05f16450-6c1d-4e75-828a-5e3403413ad9",
        "name": "jitendra",
        "phone": "919074997689",
        "email": "jitendra.patidar039@gmail.com",
        "groups": ["vip", "testing"],
        "tags": ["widget-user"],
        "status": "active",
        "source": "chat_widget",
        "createdAt": "2026-04-24T07:32:51.785Z"
      },
      {
        "id": "da1f8557-b821-4dbb-8c33-0c9ef793501a",
        "name": "Hari Prasad",
        "phone": "919492260934",
        "email": "labalahari563@gmail.com",
        "groups": ["vip", "testing"],
        "tags": [],
        "status": "active",
        "source": null,
        "createdAt": "2026-04-24T07:11:58.052Z"
      },
      {
        "id": "4d4ff56e-3bc6-4567-b0c4-85d53934f7ed",
        "name": "~Taniya",
        "phone": "+919243069035",
        "email": "",
        "groups": ["vip", "testing"],
        "tags": [],
        "status": "active",
        "source": null,
        "createdAt": "2026-04-24T07:10:28.890Z"
      }
    ],
    "total": 8,
    "limit": 20,
    "offset": 0
  }
}
```

---

### 5. contact_search

**Description:** Find a contact by ID (searches contact list and filters by ID)

**Parameters:** `{ "id": "f3bcef58-84e9-402d-b752-3a9cad10b176" }`

**Response:**
```json
{
  "id": "f3bcef58-84e9-402d-b752-3a9cad10b176",
  "channelId": "fe532ed9-3625-436d-a73b-f9fefa4494fc",
  "name": "Chandni",
  "phone": "916262728295",
  "email": "",
  "groups": [],
  "tags": [],
  "status": "active",
  "source": null,
  "lastContact": null,
  "createdAt": "2026-05-07T06:35:08.808Z",
  "updatedAt": "2026-05-07T06:35:08.808Z",
  "createdBy": "8668c957-1c3f-4849-bbfc-83ab1245a624"
}
```

---

### 6. contact_groups

**Description:** List all contact groups

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "63461cab-1563-4e40-ae1b-7deee7f328aa",
      "channelId": "fe532ed9-3625-436d-a73b-f9fefa4494fc",
      "name": "testing",
      "description": "testing",
      "createdBy": "8668c957-1c3f-4849-bbfc-83ab1245a624",
      "createdAt": "2026-05-01T07:22:45.154Z"
    },
    {
      "id": "d1bc56b1-d138-4db0-a238-144ce1469a0a",
      "channelId": "fe532ed9-3625-436d-a73b-f9fefa4494fc",
      "name": "vip",
      "description": "vip",
      "createdBy": "8668c957-1c3f-4849-bbfc-83ab1245a624",
      "createdAt": "2026-04-24T07:16:23.372Z"
    },
    {
      "id": "0de54928-c0b9-4ee7-90b5-639e1bf6759f",
      "channelId": "b932fc44-af91-4437-9e95-76acaccd440e",
      "name": "ems",
      "description": "testing",
      "createdBy": "8668c957-1c3f-4849-bbfc-83ab1245a624",
      "createdAt": "2026-04-24T06:00:25.314Z"
    },
    {
      "id": "c0ba0d6c-651b-4138-8c92-1a207fade6f3",
      "channelId": "b932fc44-af91-4437-9e95-76acaccd440e",
      "name": "vip",
      "description": "vip",
      "createdBy": "8668c957-1c3f-4849-bbfc-83ab1245a624",
      "createdAt": "2026-04-24T05:08:16.617Z"
    },
    {
      "id": "0667d268-7870-49f6-84ab-2c06fae37b50",
      "channelId": "6550e4ea-33bc-4271-847b-a79ecbea22f0",
      "name": "vip",
      "description": "testing vip",
      "createdBy": "8668c957-1c3f-4849-bbfc-83ab1245a624",
      "createdAt": "2026-03-23T09:47:53.686Z"
    }
  ]
}
```

---

### 7. template_list

**Description:** List WhatsApp message templates

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "9cf7e900-5d6f-42d3-aa68-3668c3a03236",
      "name": "sunny",
      "category": "MARKETING",
      "language": "en_US",
      "header": "Skin Care ",
      "body": "we are dealing with multiple products of skin care",
      "footer": "taniya@qcall.ai",
      "status": "APPROVED",
      "buttons": [
        {
          "type": "PHONE_NUMBER",
          "text": "9243069035",
          "phoneNumber": "919243069035"
        }
      ]
    },
    {
      "id": "d7da052a-c191-4246-99eb-8926371e59bb",
      "name": "sales_chat",
      "category": "MARKETING",
      "language": "en_US",
      "header": "thanku",
      "body": "testing",
      "status": "APPROVED"
    },
    {
      "id": "b74eb643-6f02-47a5-ace6-4713e9176e35",
      "name": "exclusive_coupon_offer",
      "category": "MARKETING",
      "language": "en_US",
      "header": "Exclusive Offer for You!",
      "body": "Great news, {{1}}! Use this exclusive coupon code to get a special discount on your next purchase. Limited redemptions available.",
      "footer": "Terms and conditions apply",
      "status": "APPROVED",
      "buttons": [
        {
          "text": "Copy offer code",
          "type": "COPY_CODE",
          "example": ["SAVE20"]
        }
      ]
    },
    {
      "id": "07d90fc3-0242-4877-bd47-9c96a368eb32",
      "name": "account_status_update",
      "category": "UTILITY",
      "language": "en_US",
      "body": "Hi {{1}}, your account at {{2}} has been successfully updated. If you did not make this change, please contact our support team immediately.",
      "footer": "This is an automated notification",
      "status": "APPROVED",
      "buttons": [
        {
          "url": "https://example.com/account",
          "text": "View Account",
          "type": "URL"
        }
      ]
    },
    {
      "id": "3dca5899-c57a-46b7-8589-d794ac5a35c8",
      "name": "limited_time_discount",
      "category": "MARKETING",
      "language": "en_US",
      "header": "Limited Time Offer!",
      "body": "Dear customer, grab our exclusive package with a limited time discount using code {{1}}. Offer valid for 7 days.",
      "status": "APPROVED",
      "buttons": [
        { "text": "Yes, interested", "type": "QUICK_REPLY" },
        { "text": "Not interested", "type": "QUICK_REPLY" }
      ]
    },
    {
      "id": "d5c559c1-ba14-409a-8f32-c0b0df19459a",
      "name": "otp_verify_code",
      "category": "AUTHENTICATION",
      "language": "en_US",
      "body": "*{{1}}* is your verification code. For your security, do not share this code.",
      "footer": "Expires in 10 minutes.",
      "status": "APPROVED",
      "buttons": [
        {
          "url": "https://www.whatsapp.com/otp/code/?otp_type=COPY_CODE&code_expiration_minutes=10&code=otp{{1}}",
          "text": "Copy Code",
          "type": "URL"
        }
      ]
    },
    {
      "id": "552a7160-678c-411a-9360-06e2b22ef9c7",
      "name": "order_shipment_update",
      "category": "UTILITY",
      "language": "en_US",
      "header": "Order #{{1}} Update",
      "body": "Hi {{1}}, your order has been shipped! Your tracking number is {{2}}. Estimated delivery: {{3}}. You can track your package using the button below.",
      "footer": "Thank you for shopping with us",
      "status": "APPROVED",
      "buttons": [
        {
          "url": "https://example.com/track/{{1}}",
          "text": "Track Order",
          "type": "URL"
        }
      ]
    },
    {
      "id": "80158953-b5ba-4107-b741-2e0e05e1dc33",
      "name": "call_permission_request",
      "category": "MARKETING",
      "language": "en_US",
      "body": "Hi {{1}}, this is {{2}} from {{3}}. We'd like to call you regarding your recent inquiry. Would it be a good time to connect?",
      "footer": "You can always opt out",
      "status": "APPROVED",
      "buttons": [
        { "text": "Yes, call me", "type": "QUICK_REPLY" },
        { "text": "Not now", "type": "QUICK_REPLY" }
      ]
    },
    {
      "id": "b29f8bd6-e7ab-4c25-82b8-f80a790ccbff",
      "name": "welcome_messge",
      "category": "MARKETING",
      "language": "en_US",
      "header": "Testing Message",
      "body": "Hello {{1}}, How may I help you?",
      "footer": "Stop",
      "status": "APPROVED"
    },
    {
      "id": "1358e86b-261e-47b4-a5ef-4443face6c5e",
      "name": "hello",
      "category": "MARKETING",
      "language": "en_US",
      "header": "thanku",
      "body": "testing",
      "footer": "Thank You",
      "status": "APPROVED"
    },
    {
      "id": "74945ecd-6d05-4585-849e-fc8a89192e24",
      "name": "welcome_ai",
      "category": "MARKETING",
      "language": "en_US",
      "header": "welcome to ai study",
      "body": "learn with ai",
      "footer": "Thank You",
      "status": "APPROVED"
    },
    {
      "id": "b3d68103-2ebc-4fa8-8a4b-c3a53c93269f",
      "name": "welcome_whatsapp_study",
      "category": "MARKETING",
      "language": "en_US",
      "header": "Testing the template",
      "body": "Thank you",
      "footer": "Thank You",
      "status": "APPROVED"
    },
    {
      "id": "94dc2c06-2920-4d87-90fa-bcdab09c91dd",
      "name": "hello_worlds",
      "category": "MARKETING",
      "language": "en_US",
      "header": "testing",
      "body": "thank u",
      "footer": "Thank You",
      "status": "APPROVED"
    },
    {
      "id": "e6968fa0-149c-4d99-ad72-08c2eb2c198c",
      "name": "sales",
      "category": "MARKETING",
      "language": "en_US",
      "header": "sales testing",
      "body": "sakes teting",
      "status": "APPROVED"
    }
  ]
}
```

---

### 8. campaign_list

**Description:** List campaigns

**Response:**
```json
{
  "success": true,
  "data": {
    "campaigns": [
      {
        "id": "3e974876-27c3-4e08-8648-ff0438d10b7b",
        "name": "Skin care",
        "description": "skin care",
        "campaignType": "contacts",
        "type": "marketing",
        "apiType": "mm_lite",
        "templateId": "9cf7e900-5d6f-42d3-aa68-3668c3a03236",
        "templateName": "sunny",
        "templateLanguage": "en_US",
        "status": "completed",
        "recipientCount": 2,
        "sentCount": 1,
        "deliveredCount": 1,
        "readCount": 1,
        "repliedCount": 0,
        "failedCount": 1,
        "completedAt": "2026-05-01T11:24:24.702Z",
        "createdAt": "2026-05-01T11:24:23.583Z"
      },
      {
        "id": "ac30a9c2-d51c-4f1a-8dd0-ed03ab8cc8b0",
        "name": "testing",
        "description": "sales testing",
        "campaignType": "contacts",
        "type": "marketing",
        "apiType": "mm_lite",
        "templateId": "d7da052a-c191-4246-99eb-8926371e59bb",
        "templateName": "sales_chat",
        "templateLanguage": "en_US",
        "status": "completed",
        "scheduledAt": "2026-04-24T12:32:00.000Z",
        "recipientCount": 1,
        "sentCount": 1,
        "deliveredCount": 1,
        "readCount": 1,
        "repliedCount": 0,
        "failedCount": 0,
        "completedAt": "2026-04-24T12:32:01.271Z",
        "createdAt": "2026-04-24T12:31:08.658Z"
      }
    ],
    "total": 2,
    "limit": 50,
    "offset": 0
  }
}
```

---

### 9. message_history

**Description:** Get message history for a contact by phone number

**Parameters:** `{ "phone": "916262728295" }`

**Response:**
```json
{
  "success": true,
  "data": {
    "messages": [
      {
        "id": "1dff72d6-fbe5-48ac-9927-c5d91e67be61",
        "conversationId": "4630287e-984c-42ad-b449-90289630d5a9",
        "whatsappMessageId": "wamid.HBgMOTE2MjYyNzI4Mjk1FQIAERgSQTE3NDg3NzU4NjFFMzJDREY5AA==",
        "fromUser": false,
        "direction": "outgoing",
        "content": "sunny",
        "type": "template",
        "fromType": "user",
        "status": "read",
        "metadata": {
          "pricing": {
            "type": "regular",
            "billable": true,
            "category": "marketing",
            "pricing_model": "PMP"
          }
        },
        "deliveredAt": "2026-05-07T06:35:28.000Z",
        "readAt": "2026-05-07T06:57:45.000Z",
        "errorCode": null,
        "errorMessage": null,
        "createdAt": "2026-05-07T06:35:25.862Z",
        "updatedAt": "2026-05-07T06:57:46.909Z"
      }
    ],
    "total": 1,
    "limit": 50,
    "offset": 0
  }
}
```

---

### 10. webhook_list

**Description:** List all configured webhooks

**Response:**
```json
{
  "success": true,
  "data": []
}
```

---

## Resources

### zeplo://api-endpoints

**Description:** Complete list of REST API endpoints

Returns full API reference including:
- **Auth:** login, logout, status
- **Campaigns:** list, get, create, updateStatus, delete, start, analytics
- **Contacts:** list, get, create, update, delete, import
- **Conversations:** list, get, updateStatus, markRead
- **Templates:** list, get, create, sync
- **Analytics:** dashboard, messages, campaigns, export
- **Channels:** list, create, health, disconnect
- **Automations:** list, get, create, toggle, execute
- **REST API v1:** sendTemplate, sendReply, messageStatus

### zeplo://schema

**Description:** Database schema metadata

Returns table names (34 tables) including users, contacts, campaigns, messages, templates, channels, automations, chatbots, plans, subscriptions, etc.

### zeplo://plans

**Description:** Account and subscription data

---

## MCP Protocol Verification

| Check | Status |
|-------|--------|
| Server initializes (MCP protocol handshake) | PASS |
| Responds to `tools/list` | PASS (19 tools registered) |
| Responds to `resources/list` | PASS (3 resources registered) |
| Tool input schema validation | PASS |
| Error handling for missing params | PASS |
| JSON-RPC 2.0 compliance | PASS |
| Stdio transport | PASS |
| Graceful shutdown (SIGINT/SIGTERM) | PASS |

---

## Claude Desktop Configuration

```json
{
  "mcpServers": {
    "zeplo": {
      "command": "node",
      "args": ["/absolute/path/to/zeplomcp/dist/index.js"],
      "env": {
        "API_V1_URL": "https://zeplo.ai/api/v1",
        "API_KEY": "your_api_key_here",
        "API_SECRET": "your_api_secret_here",
        "CHANNEL_ID": "your_channel_id_here"
      }
    }
  }
}
```

---

## Notes

- Write operations (contact_create, contact_update, contact_delete, message_send_template, message_send_reply, webhook_create/update/delete) are wired to the API but were not executed during testing to avoid modifying live production data.
- Authentication uses `X-API-Key` and `X-API-Secret` headers validated via bcrypt.
- The API key must be associated with a channel either directly or via `X-Channel-ID` header / `CHANNEL_ID` env var for most operations.
- Rate limit: 60 requests/minute, 10,000 requests/month (configurable per subscription).
