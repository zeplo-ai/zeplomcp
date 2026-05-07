import type { ToolResponse } from "../types.js";

export async function withDryRun<T extends { dryRun?: boolean }>(
  params: T,
  executor: (data: Omit<T, "dryRun">) => Promise<any>
): Promise<ToolResponse> {
  const { dryRun, ...data } = params;

  if (dryRun) {
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(
            {
              success: true,
              dryRun: true,
              message: "Validation passed. No data was written.",
              wouldCreate: data,
            },
            null,
            2
          ),
        },
      ],
    };
  }

  const result = await executor(data as Omit<T, "dryRun">);
  return {
    content: [
      {
        type: "text",
        text: JSON.stringify(result, null, 2),
      },
    ],
  };
}
