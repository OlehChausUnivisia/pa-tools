import { AzureCliCredential, ChainedTokenCredential, DeviceCodeCredential, type TokenCredential } from "@azure/identity";
import { ContentService } from "./application/contentService.js";
import { EnvironmentService } from "./application/environmentService.js";
import { FlowService } from "./application/flowService.js";
import { RunService } from "./application/runService.js";
import { SolutionService } from "./application/solutionService.js";
import { StatusService } from "./application/statusService.js";
import { TraceService } from "./application/traceService.js";
import { AZURE_CLI_PUBLIC_CLIENT_ID, AzureIdentityTokenProvider } from "./infrastructure/auth/AzureIdentityTokenProvider.js";
import { ContentHttpClient } from "./infrastructure/http/ContentHttpClient.js";
import { DataverseHttpClient } from "./infrastructure/http/DataverseHttpClient.js";
import { DiscoveryHttpClient } from "./infrastructure/http/DiscoveryHttpClient.js";
import { FlowHttpClient } from "./infrastructure/http/FlowHttpClient.js";
import { FileSelectionStore } from "./infrastructure/state/FileSelectionStore.js";

export interface AppServices {
  environmentService: EnvironmentService;
  solutionService: SolutionService;
  flowService: FlowService;
  runService: RunService;
  contentService: ContentService;
  traceService: TraceService;
  statusService: StatusService;
}

function deviceCodeCredential(): DeviceCodeCredential {
  return new DeviceCodeCredential({
    clientId: AZURE_CLI_PUBLIC_CLIENT_ID,
    tenantId: "organizations",
    userPromptCallback: (info) => {
      process.stderr.write(`${info.message}\n`);
    },
  });
}

function createCredential(): TokenCredential {
  if (process.env.PA_TOOLS_AUTH === "cli") {
    return new AzureCliCredential();
  }
  if (process.env.PA_TOOLS_AUTH === "device") {
    return deviceCodeCredential();
  }
  return new ChainedTokenCredential(new AzureCliCredential(), deviceCodeCredential());
}

export function buildAppServices(): AppServices {
  const tokenProvider = new AzureIdentityTokenProvider(createCredential());
  const selectionStore = new FileSelectionStore();
  const dataverseClient = new DataverseHttpClient(tokenProvider);
  const flowClient = new FlowHttpClient(tokenProvider);
  const contentClient = new ContentHttpClient();
  const discoveryClient = new DiscoveryHttpClient(tokenProvider);

  const flowService = new FlowService(dataverseClient, flowClient, selectionStore);

  return {
    environmentService: new EnvironmentService(discoveryClient, selectionStore),
    solutionService: new SolutionService(dataverseClient, selectionStore),
    flowService,
    runService: new RunService(flowClient, flowService, selectionStore),
    contentService: new ContentService(contentClient),
    traceService: new TraceService(dataverseClient, selectionStore),
    statusService: new StatusService(selectionStore),
  };
}
