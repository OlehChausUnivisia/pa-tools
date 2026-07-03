import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { FlowReadResult, FlowService } from "../../../application/flowService.js";
import { asWorkflowId } from "../../../domain/ids.js";
import {
  renderFlowList,
  renderFlowNoDefinition,
  renderFlowSummary,
  renderFlowTree,
  renderJson,
} from "../../../domain/render.js";
import { WORKFLOW_ID_HINT } from "../idHints.js";
import { runToolAndReport } from "../result.js";

function renderFlowReadResult(result: FlowReadResult): string {
  switch (result.mode) {
    case "no-definition":
      return renderFlowNoDefinition(result.name, result.stateLabel, result.modifiedon);
    case "action":
      return renderJson(result.action);
    case "raw":
      return renderJson(result.definition);
    case "tree":
      return renderFlowTree(result.name, result.stateLabel, result.triggerNames, result.nodes);
    case "summary":
      return renderFlowSummary(result.summary);
  }
}

export function registerFlowTools(server: McpServer, flowService: FlowService): void {
  server.registerTool(
    "pa_flows",
    {
      title: "List Power Automate flows",
      description:
        "List all flows in the currently selected solution: name, Dataverse workflowid, Flow-API flowId, and statecode. No inputs. " +
        "Requires pa_use_environment and pa_use_solution to have been run first. " +
        "workflowid feeds pa_flow; flowId feeds pa_runs/pa_run/pa_reps — use the id from the matching column, they are looked up separately and are not always equal.",
      inputSchema: {},
      annotations: { readOnlyHint: true },
    },
    async () =>
      runToolAndReport(async () => {
        const { items, solutionId } = await flowService.listFlows();
        return renderFlowList(items, solutionId);
      })
  );

  server.registerTool(
    "pa_flow",
    {
      title: "Read a flow definition",
      description:
        "Read a flow's definition. mode=summary (default) prints name/statecode/modifiedon/trigger(s)/action count; " +
        "mode=tree prints the nested action tree; mode=raw prints the full parsed definition JSON. " +
        "Pass `action` to instead dump one action's raw JSON (searches nested scopes too).",
      inputSchema: {
        workflowid: z.string().describe(WORKFLOW_ID_HINT),
        mode: z
          .enum(["summary", "tree", "raw"])
          .optional()
          .describe(
            "summary (default): name/statecode/modifiedon/triggers/action count. tree: nested indented action tree. raw: full parsed definition JSON."
          ),
        action: z
          .string()
          .optional()
          .describe("If set, ignore `mode` and dump this single action's raw JSON, searching nested scopes too."),
      },
      annotations: { readOnlyHint: true },
    },
    async ({ workflowid, mode, action }) =>
      runToolAndReport(async () =>
        renderFlowReadResult(await flowService.readFlow(asWorkflowId(workflowid), mode, action))
      )
  );
}
