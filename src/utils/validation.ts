import { formatResult } from "./formatters.js";

export async function withDryRun<T extends { dryRun?: boolean }>(
  params: T,
  executor: (data: Omit<T, "dryRun">) => Promise<unknown>
) {
  const { dryRun, ...data } = params;

  if (dryRun) {
    return formatResult({
      success: true,
      dryRun: true,
      message: "Validation passed. No data was written.",
      wouldCreate: data,
    });
  }

  const result = await executor(data as Omit<T, "dryRun">);
  return formatResult(result);
}
