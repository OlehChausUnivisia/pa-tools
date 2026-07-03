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
        "List Dataverse plugin trace logs whose typename contains the given substring: typename, createdon, duration, and truncated messageblock/exceptiondetails.",
      inputSchema: {
        typenameContains: z.string().describe("Substring to match against the plugin trace log's typename field."),
        top: z.number().optional().describe("Max number of trace logs to return, most recent first (default: 10)."),
      },
      annotations: { readOnlyHint: true },
    },
    async ({ typenameContains, top }) =>
      runToolAndReport(async () => renderTrace(await traceService.listTraces(typenameContains, top)))
  );
}
