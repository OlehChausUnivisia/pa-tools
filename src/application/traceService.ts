import {
  buildTraceDetail,
  buildTraceEntries,
  type RawTraceEntry,
  type RawTraceList,
  type TraceDetailView,
  type TraceEntryView,
} from "../domain/trace.js";
import type { DataverseClient } from "../ports/DataverseClient.js";
import type { SelectionStore } from "../ports/SelectionStore.js";
import { requireEnvironment } from "./selection.js";

export class TraceService {
  constructor(
    private readonly dataverse: DataverseClient,
    private readonly selectionStore: SelectionStore
  ) {}

  async listTraces(
    typenameContains: string,
    top: number | undefined,
    before?: string,
    skip?: number
  ): Promise<TraceEntryView[]> {
    const selection = await this.selectionStore.load();
    const { orgUrl } = requireEnvironment(selection);

    const topValue = Math.min(top ?? 10, 20);
    let filter = `contains(typename,'${typenameContains}')`;
    if (before) filter += ` and createdon lt ${before}`;

    let query =
      "plugintracelogs?$select=plugintracelogid,typename,messageblock,exceptiondetails,performanceexecutionduration,createdon" +
      `&$orderby=createdon desc&$filter=${filter}&$top=${topValue}`;
    if (skip) query += `&$skip=${skip}`;

    const raw = await this.dataverse.get<RawTraceList>(orgUrl, query);
    return buildTraceEntries(raw);
  }

  async getTrace(id: string, grep?: string): Promise<TraceDetailView> {
    const selection = await this.selectionStore.load();
    const { orgUrl } = requireEnvironment(selection);

    const raw = await this.dataverse.get<RawTraceEntry>(
      orgUrl,
      `plugintracelogs(${id})?$select=plugintracelogid,typename,messageblock,exceptiondetails,performanceexecutionduration,createdon`
    );
    return buildTraceDetail(raw, grep);
  }
}
