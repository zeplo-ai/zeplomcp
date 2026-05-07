import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { db } from "../db.js";
import { contacts } from "@shared/schema";
import { eq, desc, sql, and, or, ilike } from "drizzle-orm";
import { formatResult } from "../utils/formatters.js";
import { paginateTable } from "../utils/pagination.js";
import { withDryRun } from "../utils/validation.js";

export function registerContactTools(server: McpServer) {
  server.tool(
    "contact_list",
    "List contacts with pagination, search, and group filtering",
    {
      channelId: z.string().optional().describe("Filter by channel ID"),
      status: z.string().optional().describe("Filter by status: active, blocked, unsubscribed"),
      group: z.string().optional().describe("Filter by contact group name"),
      page: z.number().optional().default(1).describe("Page number"),
      limit: z.number().optional().default(20).describe("Items per page"),
    },
    async ({ channelId, status, group, page = 1, limit = 20 }) => {
      const conditions: SQL[] = [];
      if (channelId) conditions.push(eq(contacts.channelId, channelId));
      if (status) conditions.push(eq(contacts.status, status));
      if (group) conditions.push(sql`${contacts.groups}::jsonb @> ${JSON.stringify([group])}::jsonb`);

      const where = conditions.length > 0 ? and(...conditions) : undefined;
      return paginateTable(contacts, where, {
        page,
        limit,
        orderBy: desc(contacts.createdAt),
      });
    }
  );

  server.tool(
    "contact_get",
    "Get full contact details by ID",
    {
      id: z.string().describe("Contact ID"),
    },
    async ({ id }) => {
      const [contact] = await db
        .select()
        .from(contacts)
        .where(eq(contacts.id, id))
        .limit(1);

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
      channelId: z.string().describe("Channel ID to associate with"),
      name: z.string().describe("Contact name"),
      phone: z.string().describe("Phone number with country code"),
      email: z.string().optional().describe("Email address"),
      groups: z.array(z.string()).optional().describe("Contact groups"),
      tags: z.array(z.string()).optional().describe("Tags"),
      source: z.string().optional().default("api").describe("Source: manual, import, api, chatbot"),
      dryRun: z.boolean().optional().default(false).describe("Validate without creating"),
    },
    async (params) => {
      return withDryRun(params, async (data) => {
        const [created] = await db
          .insert(contacts)
          .values({
            channelId: data.channelId,
            name: data.name,
            phone: data.phone,
            email: data.email,
            groups: data.groups ?? [],
            tags: data.tags ?? [],
            source: data.source ?? "api",
            status: "active",
          })
          .returning();
        return created;
      });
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
      status: z.string().optional().describe("New status: active, blocked, unsubscribed"),
    },
    async ({ id, ...updates }) => {
      const filteredUpdates = Object.fromEntries(
        Object.entries(updates).filter(([_, v]) => v !== undefined)
      );

      if (Object.keys(filteredUpdates).length === 0) {
        throw new Error("No fields provided to update");
      }

      const [updated] = await db
        .update(contacts)
        .set({ ...filteredUpdates, updatedAt: new Date() })
        .where(eq(contacts.id, id))
        .returning();

      if (!updated) {
        throw new Error(`Contact not found: ${id}`);
      }

      return formatResult(updated);
    }
  );

  server.tool(
    "contact_delete",
    "Delete a contact",
    {
      id: z.string().describe("Contact ID to delete"),
    },
    async ({ id }) => {
      const [deleted] = await db
        .delete(contacts)
        .where(eq(contacts.id, id))
        .returning({ id: contacts.id, name: contacts.name });

      if (!deleted) {
        throw new Error(`Contact not found: ${id}`);
      }

      return formatResult({ success: true, deleted });
    }
  );

  server.tool(
    "contact_search",
    "Search contacts by name, phone, or email",
    {
      query: z.string().describe("Search term"),
      channelId: z.string().optional().describe("Limit to channel"),
      limit: z.number().optional().default(20).describe("Max results"),
    },
    async ({ query: q, channelId, limit = 20 }) => {
      const conditions: SQL[] = [
        or(
          ilike(contacts.name, `%${q}%`),
          ilike(contacts.phone, `%${q}%`),
          ilike(contacts.email, `%${q}%`)
        )!,
      ];
      if (channelId) conditions.push(eq(contacts.channelId, channelId));

      const results = await db
        .select()
        .from(contacts)
        .where(and(...conditions))
        .limit(limit)
        .orderBy(desc(contacts.createdAt));

      return formatResult({ query: q, count: results.length, results });
    }
  );
}
