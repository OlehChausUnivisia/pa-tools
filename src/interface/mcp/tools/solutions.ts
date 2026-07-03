import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { SolutionService } from "../../../application/solutionService.js";
import { renderSolutions } from "../../../domain/render.js";
import { runToolAndReport } from "../result.js";

export function registerSolutionTools(server: McpServer, solutionService: SolutionService): void {
  server.registerTool(
    "pa_solutions",
    {
      title: "List Dataverse solutions in the active environment",
      description:
        "List visible Dataverse solutions in the currently selected environment: friendly name, unique name, and solution ID. " +
        "Requires pa_use_environment to have been run first.",
      inputSchema: {},
      annotations: { readOnlyHint: true },
    },
    async () => runToolAndReport(async () => renderSolutions(await solutionService.listSolutions()))
  );

  server.registerTool(
    "pa_use_solution",
    {
      title: "Select the active solution",
      description:
        "Select the Dataverse solution that pa_flows operates against. Accepts the solution ID or unique name from pa_solutions.",
      inputSchema: {
        solutionId: z.string().describe("Solution ID (GUID) or unique name from pa_solutions."),
      },
      annotations: { readOnlyHint: false, idempotentHint: true },
    },
    async ({ solutionId }) =>
      runToolAndReport(async () => {
        const solution = await solutionService.useSolution(solutionId);
        return `Selected solution: ${solution.friendlyName} (${solution.uniqueName})  [${solution.id}]`;
      })
  );
}
