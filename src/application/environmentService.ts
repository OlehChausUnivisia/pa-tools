import { buildEnvironmentList, type EnvironmentInfo } from "../domain/environment.js";
import type { Selection } from "../domain/selection.js";
import type { DiscoveryClient } from "../ports/DiscoveryClient.js";
import type { SelectionStore } from "../ports/SelectionStore.js";
import { EnvironmentNotFound } from "./errors.js";

export class EnvironmentService {
  constructor(
    private readonly discovery: DiscoveryClient,
    private readonly selectionStore: SelectionStore
  ) {}

  async listEnvironments(): Promise<EnvironmentInfo[]> {
    const raw = await this.discovery.listInstances();
    return buildEnvironmentList(raw);
  }

  async useEnvironment(environmentId: string): Promise<Selection> {
    const environments = await this.listEnvironments();
    const match = environments.find(
      (env) => env.id === environmentId || env.friendlyName.toLowerCase() === environmentId.toLowerCase()
    );
    if (!match) {
      throw new EnvironmentNotFound(environmentId);
    }

    const selection: Selection = {
      orgUrl: match.apiUrl,
      envId: match.id,
      environmentName: match.friendlyName,
    };
    await this.selectionStore.save(selection);
    return selection;
  }
}
