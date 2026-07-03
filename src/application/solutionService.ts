import { buildSolutionList, type RawSolutionList, type SolutionInfo } from "../domain/solution.js";
import type { DataverseClient } from "../ports/DataverseClient.js";
import type { SelectionStore } from "../ports/SelectionStore.js";
import { SolutionNotFound } from "./errors.js";
import { requireEnvironment } from "./selection.js";

export class SolutionService {
  constructor(
    private readonly dataverse: DataverseClient,
    private readonly selectionStore: SelectionStore
  ) {}

  async listSolutions(): Promise<SolutionInfo[]> {
    const selection = await this.selectionStore.load();
    const { orgUrl } = requireEnvironment(selection);
    const raw = await this.dataverse.get<RawSolutionList>(
      orgUrl,
      "solutions?$select=solutionid,uniquename,friendlyname&$filter=isvisible eq true&$orderby=friendlyname"
    );
    return buildSolutionList(raw);
  }

  async useSolution(solutionId: string): Promise<SolutionInfo> {
    const selection = await this.selectionStore.load();
    requireEnvironment(selection);

    const solutions = await this.listSolutions();
    const match = solutions.find(
      (solution) => solution.id === solutionId || solution.uniqueName.toLowerCase() === solutionId.toLowerCase()
    );
    if (!match) {
      throw new SolutionNotFound(solutionId);
    }

    await this.selectionStore.save({ ...selection, solutionId: match.id, solutionName: match.friendlyName });
    return match;
  }
}
