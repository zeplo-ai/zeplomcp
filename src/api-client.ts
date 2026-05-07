interface RequestOptions {
  method?: string;
  body?: unknown;
  params?: Record<string, string | number | boolean | undefined>;
}

class ApiClient {
  private v1Url: string;
  private apiKey: string;
  private apiSecret: string;
  private channelId: string;

  constructor() {
    this.v1Url = (process.env.API_V1_URL || "").replace(/\/+$/, "");
    this.apiKey = process.env.API_KEY || "";
    this.apiSecret = process.env.API_SECRET || "";
    this.channelId = process.env.CHANNEL_ID || "";
  }

  get isConfigured(): boolean {
    return !!(this.v1Url && this.apiKey && this.apiSecret);
  }

  private async request<T>(path: string, options: RequestOptions = {}): Promise<T> {
    const { method = "GET", body, params } = options;
    let url = this.v1Url + path;

    if (params) {
      const qs = new URLSearchParams();
      for (const [k, v] of Object.entries(params)) {
        if (v !== undefined) qs.set(k, String(v));
      }
      const search = qs.toString();
      if (search) url += "?" + search;
    }

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      "X-API-Key": this.apiKey,
      "X-API-Secret": this.apiSecret,
    };
    if (this.channelId) {
      headers["X-Channel-ID"] = this.channelId;
    }

    const res = await fetch(url, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });

    const text = await res.text().catch(() => "");
    if (!res.ok) {
      throw new Error(`API ${res.status}: ${text || res.statusText} [${method} ${path}]`);
    }

    try {
      return JSON.parse(text) as T;
    } catch {
      return text as unknown as T;
    }
  }

  // --- Account ---
  async getAccount() {
    return this.request("/account");
  }
  async getAccountUsage() {
    return this.request("/account/usage");
  }

  // --- Contacts ---
  async listContacts(params?: Record<string, unknown>) {
    return this.request("/contacts", { params: params as RequestOptions["params"] });
  }
  async getContact(id: string) {
    return this.request(`/contacts/${id}`);
  }
  async createContact(data: Record<string, unknown>) {
    return this.request("/contacts", { method: "POST", body: data });
  }
  async updateContact(id: string, data: Record<string, unknown>) {
    return this.request(`/contacts/${id}`, { method: "PUT", body: data });
  }
  async deleteContact(id: string) {
    return this.request(`/contacts/${id}`, { method: "DELETE" });
  }
  async getContactGroups() {
    return this.request("/contacts/groups");
  }

  // --- Messages ---
  async sendTemplateMessage(data: Record<string, unknown>) {
    return this.request("/messages/template", { method: "POST", body: data });
  }
  async sendReplyMessage(data: Record<string, unknown>) {
    return this.request("/messages/reply", { method: "POST", body: data });
  }
  async getMessageStatus(messageId: string) {
    return this.request(`/messages/status/${messageId}`);
  }
  async getContactMessages(phone: string) {
    return this.request(`/messages/${encodeURIComponent(phone)}`);
  }

  // --- Templates ---
  async listTemplates(params?: Record<string, unknown>) {
    return this.request("/templates", { params: params as RequestOptions["params"] });
  }

  // --- Campaigns ---
  async listCampaigns(params?: Record<string, unknown>) {
    return this.request("/campaigns", { params: params as RequestOptions["params"] });
  }

  // --- Webhooks ---
  async listWebhooks() {
    return this.request("/webhooks");
  }
  async createWebhook(data: Record<string, unknown>) {
    return this.request("/webhooks", { method: "POST", body: data });
  }
  async updateWebhook(id: string, data: Record<string, unknown>) {
    return this.request(`/webhooks/${id}`, { method: "PUT", body: data });
  }
  async deleteWebhook(id: string) {
    return this.request(`/webhooks/${id}`, { method: "DELETE" });
  }
}

export const apiClient = new ApiClient();
