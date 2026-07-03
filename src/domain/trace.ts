export interface RawTraceEntry {
  typename?: string;
  createdon?: string;
  performanceexecutionduration?: number;
  messageblock?: string;
  exceptiondetails?: string;
}

export interface RawTraceList {
  value?: RawTraceEntry[];
}

export interface TraceEntryView {
  typename: string;
  createdon: string;
  durationMs: string;
  message?: string;
  exception?: string;
}

function truncate(text: string | undefined, limit = 400): string | undefined {
  if (!text) return undefined;
  const collapsed = text.replace(/\n/g, " ").trim();
  if (!collapsed) return undefined;
  return collapsed.length <= limit ? collapsed : `${collapsed.slice(0, limit)}…`;
}

export function buildTraceEntries(list: RawTraceList): TraceEntryView[] {
  return (list.value ?? []).map((item) => {
    const view: TraceEntryView = {
      typename: item.typename ?? "?",
      createdon: item.createdon ?? "?",
      durationMs: item.performanceexecutionduration?.toString() ?? "?",
    };
    const message = truncate(item.messageblock);
    if (message) view.message = message;
    const exception = truncate(item.exceptiondetails);
    if (exception) view.exception = exception;
    return view;
  });
}
