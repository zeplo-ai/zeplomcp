export function getApiEndpoints(): object {
  return {
    baseUrl: "/api",
    endpoints: {
      auth: {
        login: { method: "POST", path: "/api/auth/login" },
        logout: { method: "POST", path: "/api/auth/logout" },
        status: { method: "GET", path: "/api/auth/status" },
      },
      campaigns: {
        list: { method: "GET", path: "/api/campaigns" },
        get: { method: "GET", path: "/api/campaigns/:id" },
        create: { method: "POST", path: "/api/campaigns" },
        updateStatus: { method: "PATCH", path: "/api/campaigns/:id/status" },
        delete: { method: "DELETE", path: "/api/campaigns/:id" },
        start: { method: "POST", path: "/api/campaigns/:id/start" },
        analytics: { method: "GET", path: "/api/campaigns/:id/analytics" },
      },
      contacts: {
        list: { method: "GET", path: "/api/contacts" },
        get: { method: "GET", path: "/api/contacts/:id" },
        create: { method: "POST", path: "/api/contacts" },
        update: { method: "PUT", path: "/api/contacts/:id" },
        delete: { method: "DELETE", path: "/api/contacts/:id" },
        import: { method: "POST", path: "/api/contacts/import" },
      },
      conversations: {
        list: { method: "GET", path: "/api/conversations" },
        get: { method: "GET", path: "/api/conversations/:id" },
        updateStatus: { method: "PATCH", path: "/api/conversations/:id/status" },
        markRead: { method: "PUT", path: "/api/conversations/:id/read" },
      },
      templates: {
        list: { method: "GET", path: "/api/templates" },
        get: { method: "GET", path: "/api/templates/:id" },
        create: { method: "POST", path: "/api/templates" },
        sync: { method: "POST", path: "/api/templates/sync" },
      },
      analytics: {
        dashboard: { method: "GET", path: "/api/analytics" },
        messages: { method: "GET", path: "/api/analytics/messages" },
        campaigns: { method: "GET", path: "/api/analytics/campaigns" },
        export: { method: "GET", path: "/api/analytics/export" },
      },
      channels: {
        list: { method: "GET", path: "/api/channels" },
        create: { method: "POST", path: "/api/channels" },
        health: { method: "POST", path: "/api/channels/:id/health" },
        disconnect: { method: "POST", path: "/api/channels/:id/disconnect" },
      },
      automations: {
        list: { method: "GET", path: "/api/automations" },
        get: { method: "GET", path: "/api/automations/:id" },
        create: { method: "POST", path: "/api/automations" },
        toggle: { method: "POST", path: "/api/automations/:id/toggle" },
        execute: { method: "POST", path: "/api/automations/:automationId/execute" },
      },
      restApiV1: {
        sendTemplate: { method: "POST", path: "/api/v1/messages/template", auth: "API Key" },
        sendReply: { method: "POST", path: "/api/v1/messages/reply", auth: "API Key" },
        messageStatus: { method: "GET", path: "/api/v1/messages/status/:messageId", auth: "API Key" },
      },
    },
    authentication: {
      web: "Session-based (express-session)",
      api: "API Key via x-api-key and x-api-secret headers",
    },
  };
}
