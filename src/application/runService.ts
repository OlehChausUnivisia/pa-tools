import {
  buildRepetitionViews,
  buildRunListItems,
  buildRunView,
  type RawActionList,
  type RawRun,
  type RawRunList,
  type RepetitionView,
  type RunListItemView,
  type RunView,
} from "../domain/run.js";
import { asFlowApiId, type FlowApiId, type RunId } from "../domain/ids.js";
import { ResourceNotFoundError } from "../ports/errors.js";
import type { FlowClient } from "../ports/FlowClient.js";
import type { SelectionStore } from "../ports/SelectionStore.js";
import type { FlowService } from "./flowService.js";
import { requireEnvironment } from "./selection.js";

export class RunService {
  constructor(
    private readonly flowClient: FlowClient,
    private readonly flowService: FlowService,
    private readonly selectionStore: SelectionStore
  ) {}

  private async resolveFlowApiId(candidateId: FlowApiId): Promise<FlowApiId> {
    try {
      const { items } = await this.flowService.listFlows();
      const match = items.find((item) => item.id === candidateId && item.flowApiId);
      return match?.flowApiId ? asFlowApiId(match.flowApiId) : candidateId;
    } catch {
      return candidateId;
    }
  }

  private async withFlowIdFallback<T>(
    flowId: FlowApiId,
    call: (id: FlowApiId) => Promise<T>
  ): Promise<T> {
    try {
      return await call(flowId);
    } catch (err) {
      if (!(err instanceof ResourceNotFoundError)) throw err;
      const resolved = await this.resolveFlowApiId(flowId);
      if (resolved === flowId) throw err;
      return call(resolved);
    }
  }

  async listRuns(flowId: FlowApiId, top: number | undefined): Promise<RunListItemView[]> {
    const selection = await this.selectionStore.load();
    const { envId } = requireEnvironment(selection);

    return this.withFlowIdFallback(flowId, async (id) => {
      const runs = await this.flowClient.get<RawRunList>(envId, `flows/${id}/runs`);
      return buildRunListItems(runs, top ?? 10);
    });
  }

  async getRun(flowId: FlowApiId, runId: RunId): Promise<RunView> {
    const selection = await this.selectionStore.load();
    const { envId } = requireEnvironment(selection);

    return this.withFlowIdFallback(flowId, async (id) => {
      const run = await this.flowClient.get<RawRun>(envId, `flows/${id}/runs/${runId}`);
      const actions = await this.flowClient.get<RawActionList>(envId, `flows/${id}/runs/${runId}/actions`);
      return buildRunView(run, actions);
    });
  }

  async getRepetitions(flowId: FlowApiId, runId: RunId, actionName: string): Promise<RepetitionView[]> {
    const selection = await this.selectionStore.load();
    const { envId } = requireEnvironment(selection);

    const encodedName = encodeURIComponent(actionName);
    try {
      const reps = await this.withFlowIdFallback(flowId, (id) =>
        this.flowClient.get<RawActionList>(envId, `flows/${id}/runs/${runId}/actions/${encodedName}/repetitions`)
      );
      return buildRepetitionViews(reps);
    } catch (err) {
      if (err instanceof ResourceNotFoundError) return [];
      throw err;
    }
  }
}
