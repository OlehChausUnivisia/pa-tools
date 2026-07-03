export const WORKFLOW_ID_HINT =
  "Dataverse workflowid GUID (the workflowid column from pa_flows). Feeds pa_flow.";

export const FLOW_API_ID_HINT =
  "Flow-API GUID (the flowId column from pa_flows, or from the portal run URL .../flows/{flowId}/runs/{runId}). Feeds pa_runs/pa_run/pa_reps. " +
  "If you only have the workflowid, pass that instead — these tools automatically resolve it against the active solution's flow list if the direct lookup fails.";
