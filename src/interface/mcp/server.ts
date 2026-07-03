import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { AppServices } from "../../composition.js";
import { registerContentTools } from "./tools/content.js";
import { registerEnvironmentTools } from "./tools/environments.js";
import { registerFlowTools } from "./tools/flows.js";
import { registerRunTools } from "./tools/runs.js";
import { registerSolutionTools } from "./tools/solutions.js";
import { registerStatusTools } from "./tools/status.js";
import { registerTraceTools } from "./tools/trace.js";

export function buildMcpServer(services: AppServices): McpServer {
  const server = new McpServer({ name: "pa-tools", version: "1.0.0" });

  registerEnvironmentTools(server, services.environmentService);
  registerSolutionTools(server, services.solutionService);
  registerStatusTools(server, services.statusService);
  registerFlowTools(server, services.flowService);
  registerRunTools(server, services.runService);
  registerContentTools(server, services.contentService);
  registerTraceTools(server, services.traceService);

  return server;
}
