import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { ToolContext } from "../types.js";
import { apiClient } from "../api-client.js";
import { formatResult } from "../utils/formatters.js";

export function registerContactTools(server: McpServer, _ctx: ToolContext) {
  server.tool(
    "contact_list",
    "List contacts with pagination",
    {
      page: z.number().optional().default(1).describe("Page number"),
      limit: z.number().optional().default(20).describe("Items per page"),
    },
    async ({ page = 1, limit = 20 }) => {
      const result = await apiClient.listContacts({ page, limit });
      return formatResult(result);
    }
  );

  server.tool(
    "contact_search",
    "Find a contact by ID (searches contact list and filters by ID)",
    {
      id: z.string().describe("Contact ID to find"),
    },
    async ({ id }) => {
      const result = await apiClient.listContacts({ limit: 100 });
      const data = result as { success: boolean; data: { contacts: Array<{ id: string }> } };
      const contact = data.data?.contacts?.find((c: { id: string }) => c.id === id);
      if (!contact) {
        throw new Error(`Contact not found: ${id}`);
      }
      return formatResult(contact);
    }
  );

  server.tool(
    "contact_create",
    "Create a new contact",
    {
      name: z.string().describe("Contact name"),
      phone: z.string().describe("Phone number with country code"),
      email: z.string().optional().describe("Email address"),
      groups: z.array(z.string()).optional().describe("Contact groups"),
      tags: z.array(z.string()).optional().describe("Tags"),
    },
    async ({ ...data }) => {
      const result = await apiClient.createContact(data);
      return formatResult(result);
    }
  );

  server.tool(
    "contact_update",
    "Update contact fields",
    {
      id: z.string().describe("Contact ID"),
      name: z.string().optional().describe("New name"),
      email: z.string().optional().describe("New email"),
      groups: z.array(z.string()).optional().describe("New groups"),
      tags: z.array(z.string()).optional().describe("New tags"),
    },
    async ({ id, ...updates }) => {
      const filtered = Object.fromEntries(
        Object.entries(updates).filter(([_, v]) => v !== undefined)
      );
      if (Object.keys(filtered).length === 0) {
        throw new Error("No fields provided to update");
      }
      const result = await apiClient.updateContact(id, filtered);
      return formatResult(result);
    }
  );

  server.tool(
    "contact_delete",
    "Delete a contact",
    {
      id: z.string().describe("Contact ID to delete"),
    },
    async ({ id }) => {
      const result = await apiClient.deleteContact(id);
      return formatResult(result);
    }
  );

  server.tool(
    "contact_groups",
    "List all contact groups",
    {},
    async () => {
      const result = await apiClient.getContactGroups();
      return formatResult(result);
    }
  );
}
