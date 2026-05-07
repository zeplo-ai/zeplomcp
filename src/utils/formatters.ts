import type { ToolResponse } from "../types.js";
import type { PaginatedResult } from "../types.js";

export function formatResult(data: any): ToolResponse {
  return {
    content: [
      {
        type: "text",
        text: JSON.stringify(data, null, 2),
      },
    ],
  };
}

export function formatPaginated<T>(result: PaginatedResult<T>): ToolResponse {
  return {
    content: [
      {
        type: "text",
        text: JSON.stringify(result, null, 2),
      },
    ],
  };
}

export function formatError(message: string, details?: any): ToolResponse {
  return {
    content: [
      {
        type: "text",
        text: JSON.stringify(
          {
            error: true,
            message,
            ...(details ? { details } : {}),
          },
          null,
          2
        ),
      },
    ],
  };
}
