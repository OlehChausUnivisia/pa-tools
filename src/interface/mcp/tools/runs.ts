import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { RunService } from "../../../application/runService.js";
import { asFlowApiId, asRunId } from "../../../domain/ids.js";
import { renderRepetitions, renderRun, renderRunList } from "../../../domain/render.js";
import { FLOW_API_ID_HINT } from "../idHints.js";
import { runToolAndReport } from "../result.js";

const RUN_ID_HINT = "Run ID (from pa_runs, or the portal run URL .../flows/{flowId}/runs/{runId}).";

export function registerRunTools(server: McpServer, runService: RunService): void {
  server.registerTool(
    "pa_runs",
    {
      title: "List recent runs of a flow",
      description: "List recent runs of a flow: run ID, status, start/end time, most recent first. Feed a run ID into pa_run for details.",
      inputSchema: {
        flowId: z.string().describe(FLOW_API_ID_HINT),
        top: z.number().optional().describe("Max number of runs to return, most recent first (default: 10)."),
      },
      annotations: { readOnlyHint: true },
    },
    async ({ flowId, top }) =>
      runToolAndReport(async () => renderRunList(await runService.listRuns(asFlowApiId(flowId), top)))
  );

  server.registerTool(
    "pa_run",
    {
      title: "Get a flow run's status and failed actions",
      description:
        "Print a flow run's status/code/start/end time, then list non-succeeded actions with status, code, error message, start/end time, and duration in ms " +
        "(or all actions if `all` is set — pass `all: true` to see per-action durations for every action, e.g. to find which action(s) account for a slow run).",
      inputSchema: {
        flowId: z.string().describe(FLOW_API_ID_HINT),
        runId: z.string().describe(RUN_ID_HINT),
        all: z
          .boolean()
          .optional()
          .describe("If true, list every action regardless of status (default: only non-succeeded actions)."),
        includeContentLinks: z
          .boolean()
          .optional()
          .describe(
            "If true, include pre-signed inputs/outputs content-link URIs for the listed actions (default: false). Feed a URI to pa_content."
          ),
      },
      annotations: { readOnlyHint: true },
    },
    async ({ flowId, runId, all, includeContentLinks }) =>
      runToolAndReport(async () =>
        renderRun(
          await runService.getRun(asFlowApiId(flowId), asRunId(runId)),
          Boolean(all),
          Boolean(includeContentLinks)
        )
      )
  );

  server.registerTool(
    "pa_reps",
    {
      title: "List repetitions of a looped/scoped action in a run",
      description:
        "List repetitions of an action that runs multiple times inside a flow run — an action nested inside a Foreach loop, or inside a Scope with concurrency: " +
        "repetition name (index path), status, code, error message (this is usually where the real template error lives), start/end time and duration in ms, and inputs/outputs content-link URIs (feed these to pa_content). " +
        "actionName must be a child action inside the loop/scope, not the Foreach or Scope action's own name — the container itself has no repetitions.",
      inputSchema: {
        flowId: z.string().describe(FLOW_API_ID_HINT),
        runId: z.string().describe(RUN_ID_HINT),
        actionName: z
          .string()
          .describe(
            "Name of an action nested inside a Foreach loop or a concurrent Scope (as shown in pa_flow --tree or pa_run), not the Foreach/Scope action's own name."
          ),
      },
      annotations: { readOnlyHint: true },
    },
    async ({ flowId, runId, actionName }) =>
      runToolAndReport(async () =>
        renderRepetitions(await runService.getRepetitions(asFlowApiId(flowId), asRunId(runId), actionName))
      )
  );
}
