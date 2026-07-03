import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { EnvironmentService } from "../../../application/environmentService.js";
import { renderEnvironments } from "../../../domain/render.js";
import { runToolAndReport } from "../result.js";

export function registerEnvironmentTools(server: McpServer, environmentService: EnvironmentService): void {
  server.registerTool(
    "pa_environments",
    {
      title: "List Power Platform environments",
      description:
        "List every Power Platform environment visible to the signed-in account: friendly name, environment ID, and API URL.",
      inputSchema: {},
      annotations: { readOnlyHint: true },
    },
    async () => runToolAndReport(async () => renderEnvironments(await environmentService.listEnvironments()))
  );

  server.registerTool(
    "pa_use_environment",
    {
      title: "Select the active environment",
      description:
        "Select the Power Platform environment that pa_flows, pa_flow, pa_run, pa_reps, pa_solutions, and pa_trace operate against. " +
        "Accepts the environment ID or friendly name from pa_environments. Clears any previously selected solution.",
      inputSchema: {
        environmentId: z.string().describe("Environment ID (GUID) or friendly name from pa_environments."),
      },
      annotations: { readOnlyHint: false, idempotentHint: true },
    },
    async ({ environmentId }) =>
      runToolAndReport(async () => {
        const selection = await environmentService.useEnvironment(environmentId);
        return `Selected environment: ${selection.environmentName}  [${selection.envId}]  ${selection.orgUrl}`;
      })
  );
}
