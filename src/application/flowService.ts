import {
  attachFlowApiIds,
  buildActionTree,
  buildFlowSummary,
  findAction,
  parseDefinition,
  stateLabel,
  type ActionTreeNode,
  type FlowDefinition,
  type FlowListItem,
  type FlowSummary,
  type RawFlowApiList,
  type RawWorkflow,
} from "../domain/flow.js";
import type { WorkflowId } from "../domain/ids.js";
import type { DataverseClient } from "../ports/DataverseClient.js";
import type { FlowClient } from "../ports/FlowClient.js";
import type { SelectionStore } from "../ports/SelectionStore.js";
import { ActionNotFound } from "./errors.js";
import { requireEnvironment, requireSolution } from "./selection.js";

interface SolutionComponentList {
  value?: { objectid?: string }[];
}

export type FlowReadResult =
  | { mode: "no-definition"; name: string; stateLabel: string; modifiedon: string }
  | { mode: "action"; action: unknown }
  | { mode: "raw"; definition: FlowDefinition }
  | { mode: "tree"; name: string; stateLabel: string; triggerNames: string[]; nodes: ActionTreeNode[] }
  | { mode: "summary"; summary: FlowSummary };

export class FlowService {
  constructor(
    private readonly dataverse: DataverseClient,
    private readonly flowClient: FlowClient,
    private readonly selectionStore: SelectionStore
  ) {}

  async listFlows(): Promise<{ items: FlowListItem[]; solutionId: string }> {
    const selection = await this.selectionStore.load();
    const { orgUrl, envId } = requireEnvironment(selection);
    const solutionId = requireSolution(selection);

    const components = await this.dataverse.get<SolutionComponentList>(
      orgUrl,
      `solutioncomponents?$select=objectid&$filter=_solutionid_value eq ${solutionId} and componenttype eq 29`
    );
    const ids = (components.value ?? []).map((c) => c.objectid).filter((id): id is string => Boolean(id));

    const items: FlowListItem[] = [];
    for (const id of ids) {
      try {
        const wf = await this.dataverse.get<RawWorkflow>(orgUrl, `workflows(${id})?$select=name,statecode,category`);
        items.push({ id, name: wf.name ?? "<unknown>", stateLabel: stateLabel(wf.statecode) });
      } catch {
        items.push({ id, name: "<failed to fetch>", stateLabel: "?" });
      }
    }

    let flowApiList: RawFlowApiList = {};
    try {
      flowApiList = await this.flowClient.get<RawFlowApiList>(envId, "flows");
    } catch {
      flowApiList = {};
    }

    return { items: attachFlowApiIds(items, flowApiList), solutionId };
  }

  async readFlow(
    workflowId: WorkflowId,
    mode: "summary" | "tree" | "raw" | undefined,
    action: string | undefined
  ): Promise<FlowReadResult> {
    const selection = await this.selectionStore.load();
    const { orgUrl } = requireEnvironment(selection);

    const wf = await this.dataverse.get<RawWorkflow>(
      orgUrl,
      `workflows(${workflowId})?$select=name,clientdata,statecode,modifiedon`
    );

    if (!wf.clientdata) {
      return {
        mode: "no-definition",
        name: wf.name ?? "<unknown>",
        stateLabel: stateLabel(wf.statecode),
        modifiedon: wf.modifiedon ?? "?",
      };
    }

    const definition = parseDefinition(wf.clientdata);

    if (action) {
      const found = findAction(definition.actions, action);
      if (!found) throw new ActionNotFound(action);
      return { mode: "action", action: found };
    }

    const effectiveMode = mode ?? "summary";

    if (effectiveMode === "raw") {
      return { mode: "raw", definition };
    }

    if (effectiveMode === "tree") {
      return {
        mode: "tree",
        name: wf.name ?? "<unknown>",
        stateLabel: stateLabel(wf.statecode),
        triggerNames: Object.keys(definition.triggers ?? {}),
        nodes: buildActionTree(definition.actions),
      };
    }

    return { mode: "summary", summary: buildFlowSummary(wf, definition) };
  }
}
