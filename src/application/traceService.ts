import { buildTraceEntries, type RawTraceList, type TraceEntryView } from "../domain/trace.js";
import type { DataverseClient } from "../ports/DataverseClient.js";
import type { SelectionStore } from "../ports/SelectionStore.js";
import { requireEnvironment } from "./selection.js";

export class TraceService {
  constructor(
    private readonly dataverse: DataverseClient,
    private readonly selectionStore: SelectionStore
  ) {}

  async listTraces(typenameContains: string, top: number | undefined): Promise<TraceEntryView[]> {
    const selection = await this.selectionStore.load();
    const { orgUrl } = requireEnvironment(selection);

    const topValue = top ?? 10;
    const query =
      "plugintracelogs?$select=typename,messageblock,exceptiondetails,performanceexecutionduration,createdon" +
      `&$orderby=createdon desc&$filter=contains(typename,'${typenameContains}')&$top=${topValue}`;

    const raw = await this.dataverse.get<RawTraceList>(orgUrl, query);
    return buildTraceEntries(raw);
  }
}
