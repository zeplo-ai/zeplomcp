import type { ToolContext } from "../types.js";
import { apiClient } from "../api-client.js";

export async function getPlansData(ctx: ToolContext): Promise<object> {
  if (ctx.isApiMode) {
    return (await apiClient.getAccount()) as object;
  }
  return { availablePlans: [], total: 0, message: "Direct DB mode requires @shared/schema" };
}
