import type { CallToolResult } from "@modelcontextprotocol/sdk/types.js";
import { CategorizedError, type ErrorCategory } from "../../ports/errors.js";

export function textResult(text: string): CallToolResult {
  return { content: [{ type: "text", text }] };
}

export function errorResult(err: unknown): CallToolResult {
  const { message, category, isRetryable } = describeError(err);
  const text = `[${category}, ${isRetryable ? "retryable" : "not retryable"}] ${message}`;
  return {
    content: [{ type: "text", text }],
    isError: true,
    structuredContent: { isError: true, errorCategory: category, isRetryable, description: message },
  };
}

function describeError(err: unknown): { message: string; category: ErrorCategory; isRetryable: boolean } {
  if (err instanceof CategorizedError) {
    return { message: err.message, category: err.category, isRetryable: err.isRetryable };
  }
  const message = err instanceof Error ? err.message : String(err);
  return { message, category: "business", isRetryable: false };
}

export async function runToolAndReport(fn: () => Promise<string>): Promise<CallToolResult> {
  try {
    return textResult(await fn());
  } catch (err) {
    return errorResult(err);
  }
}
