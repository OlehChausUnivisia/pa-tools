import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { ContentService } from "../../../application/contentService.js";
import { renderContent } from "../../../domain/render.js";
import { runToolAndReport } from "../result.js";

export function registerContentTools(server: McpServer, contentService: ContentService): void {
  server.registerTool(
    "pa_content",
    {
      title: "Fetch a SAS content-link URL",
      description:
        "GET a SAS content-link URL (an inputsLink.uri / outputsLink.uri from pa_run or pa_reps output) with NO Authorization header — these are pre-signed URLs and sending a Bearer token causes a 401 — and pretty-print the JSON body.",
      inputSchema: {
        url: z.string().describe("The full pre-signed content-link URL (inputsLink.uri or outputsLink.uri) to fetch."),
      },
      annotations: { readOnlyHint: true, openWorldHint: true },
    },
    async ({ url }) => runToolAndReport(async () => renderContent(await contentService.fetchContent(url)))
  );
}
