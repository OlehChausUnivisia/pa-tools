export interface RawTraceEntry {
  plugintracelogid?: string;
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
  id: string;
  typename: string;
  createdon: string;
  durationMs: string;
  message?: string;
  exception?: string;
}

export interface TraceDetailView {
  id: string;
  typename: string;
  createdon: string;
  durationMs: string;
  message?: string;
  exception?: string;
}

function collapse(text: string): string | undefined {
  const collapsed = text.replace(/\n/g, " ").trim();
  return collapsed || undefined;
}

function truncateHeadTail(text: string | undefined, headLimit = 300, tailLimit = 700): string | undefined {
  if (!text) return undefined;
  const collapsed = collapse(text);
  if (!collapsed) return undefined;
  if (collapsed.length <= headLimit + tailLimit) return collapsed;
  const head = collapsed.slice(0, headLimit);
  const tail = collapsed.slice(collapsed.length - tailLimit);
  const hiddenChars = collapsed.length - headLimit - tailLimit;
  return `${head} …[${hiddenChars} chars truncated]… ${tail}`;
}

export function buildTraceEntries(list: RawTraceList): TraceEntryView[] {
  return (list.value ?? []).map((item) => {
    const view: TraceEntryView = {
      id: item.plugintracelogid ?? "?",
      typename: item.typename ?? "?",
      createdon: item.createdon ?? "?",
      durationMs: item.performanceexecutionduration?.toString() ?? "?",
    };
    const message = truncateHeadTail(item.messageblock);
    if (message) view.message = message;
    const exception = truncateHeadTail(item.exceptiondetails);
    if (exception) view.exception = exception;
    return view;
  });
}

function grepLines(text: string, needle: string, context = 2): string {
  const lines = text.split("\n");
  const needleLower = needle.toLowerCase();
  const matched = new Set<number>();
  lines.forEach((line, i) => {
    if (line.toLowerCase().includes(needleLower)) {
      for (let j = Math.max(0, i - context); j <= Math.min(lines.length - 1, i + context); j++) {
        matched.add(j);
      }
    }
  });
  if (matched.size === 0) return "(no lines matching grep)";

  const sorted = [...matched].sort((a, b) => a - b);
  const out: string[] = [];
  let prev = -2;
  for (const i of sorted) {
    if (i !== prev + 1) out.push("  …");
    out.push(`  ${lines[i]}`);
    prev = i;
  }
  return out.join("\n");
}

export function buildTraceDetail(item: RawTraceEntry, grep?: string): TraceDetailView {
  const view: TraceDetailView = {
    id: item.plugintracelogid ?? "?",
    typename: item.typename ?? "?",
    createdon: item.createdon ?? "?",
    durationMs: item.performanceexecutionduration?.toString() ?? "?",
  };
  if (item.messageblock) {
    view.message = grep ? grepLines(item.messageblock, grep) : item.messageblock;
  }
  if (item.exceptiondetails) {
    view.exception = grep ? grepLines(item.exceptiondetails, grep) : item.exceptiondetails;
  }
  return view;
}
