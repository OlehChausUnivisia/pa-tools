import type { CallToolResult } from "@modelcontextprotocol/sdk/types.js";

export function textResult(text: string): CallToolResult {
  return { content: [{ type: "text", text }] };
}

export function errorResult(text: string): CallToolResult {
  return { content: [{ type: "text", text }], isError: true };
}

export async function runToolAndReport(fn: () => Promise<string>): Promise<CallToolResult> {
  try {
    return textResult(await fn());
  } catch (err) {
    return errorResult(err instanceof Error ? err.message : String(err));
  }
}
