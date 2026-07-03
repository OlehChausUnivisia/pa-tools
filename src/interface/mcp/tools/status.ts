import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { StatusService } from "../../../application/statusService.js";
import { renderStatus } from "../../../domain/render.js";
import { runToolAndReport } from "../result.js";

export function registerStatusTools(server: McpServer, statusService: StatusService): void {
  server.registerTool(
    "pa_status",
    {
      title: "Show the active environment and solution",
      description: "Print the currently selected environment and solution, or a hint to select one if none is active.",
      inputSchema: {},
      annotations: { readOnlyHint: true },
    },
    async () => runToolAndReport(async () => renderStatus(await statusService.getSelection()))
  );
}
