import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { TraceService } from "../../../application/traceService.js";
import { renderTrace } from "../../../domain/render.js";
import { runToolAndReport } from "../result.js";

export function registerTraceTools(server: McpServer, traceService: TraceService): void {
  server.registerTool(
    "pa_trace",
    {
      title: "List Dataverse plugin trace logs",
      description:
        "List Dataverse plugin trace logs whose typename contains the given substring: typename, createdon, duration, and truncated messageblock/exceptiondetails. " +
        "Only returns the most recent page (see `top`) — pass `before` (the oldest `createdon` from the previous page) to page backwards to earlier logs.",
      inputSchema: {
        typenameContains: z.string().describe("Substring to match against the plugin trace log's typename field."),
        top: z
          .number()
          .optional()
          .describe("Max number of trace logs to return, most recent first (default: 10, capped at 20)."),
        before: z
          .string()
          .optional()
          .describe(
            "ISO createdon cutoff — only return logs strictly older than this. Pass the oldest createdon from " +
              "the previous page to fetch the next page of earlier logs."
          ),
        skip: z.number().optional().describe("Number of matching logs to skip before applying `top` (OData $skip)."),
      },
      annotations: { readOnlyHint: true },
    },
    async ({ typenameContains, top, before, skip }) =>
      runToolAndReport(async () => renderTrace(await traceService.listTraces(typenameContains, top, before, skip)))
  );
}
