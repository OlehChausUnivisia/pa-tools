import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { buildAppServices } from "./composition.js";
import { buildMcpServer } from "./interface/mcp/server.js";

async function main(): Promise<void> {
  const services = buildAppServices();
  const server = buildMcpServer(services);
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((err) => {
  console.error("pa-tools MCP server failed to start:", err);
  process.exit(1);
});
