import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { TraceService } from "../../../application/traceService.js";
import { renderTrace, renderTraceDetail } from "../../../domain/render.js";
import { ValidationError } from "../../../ports/errors.js";
import { runToolAndReport } from "../result.js";

export function registerTraceTools(server: McpServer, traceService: TraceService): void {
  server.registerTool(
    "pa_trace",
    {
      title: "List or inspect Dataverse plugin trace logs",
      description:
        "List mode (pass `typenameContains`): list plugin trace logs whose typename contains the given substring — typename, createdon, duration, id, " +
        "and messageblock/exceptiondetails truncated to head+tail (the interesting content, e.g. a final summary line, is usually at the end). " +
        "Only returns one page at a time — pass `before` (the oldest createdon from the previous page) or `skip` to page back to earlier logs. " +
        "Detail mode (pass `id`, the plugintracelogid from a list result): fetch that one record's full untruncated messageblock/exceptiondetails. " +
        "Combine with `grep` to return only matching lines (with surrounding context) instead of the whole blob.",
      inputSchema: {
        typenameContains: z
          .string()
          .optional()
          .describe("List mode: substring to match against the plugin trace log's typename field."),
        top: z
          .number()
          .optional()
          .describe("List mode: max number of trace logs to return, most recent first (default: 10, capped at 20)."),
        before: z
          .string()
          .optional()
          .describe(
            "List mode: ISO createdon cutoff — only return logs strictly older than this. Pass the oldest " +
              "createdon from the previous page to fetch the next page of earlier logs."
          ),
        skip: z
          .number()
          .optional()
          .describe("List mode: number of matching logs to skip before applying `top` (OData $skip)."),
        id: z
          .string()
          .optional()
          .describe("Detail mode: plugintracelogid of a specific trace log (from a prior list result) to fetch in full."),
        grep: z
          .string()
          .optional()
          .describe("Detail mode only: substring to filter messageblock/exceptiondetails lines by, with surrounding context lines."),
      },
      annotations: { readOnlyHint: true },
    },
    async ({ typenameContains, top, before, skip, id, grep }) =>
      runToolAndReport(async () => {
        if (id) {
          return renderTraceDetail(await traceService.getTrace(id, grep));
        }
        if (!typenameContains) {
          throw new ValidationError("typenameContains is required in list mode (or pass `id` for detail mode).");
        }
        return renderTrace(await traceService.listTraces(typenameContains, top, before, skip));
      })
  );
}
