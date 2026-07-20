import type { ActionTreeNode, FlowListItem, FlowSummary } from "./flow.js";
import type { RepetitionView, RunListItemView, RunView } from "./run.js";
import type { TraceDetailView, TraceEntryView } from "./trace.js";
import type { EnvironmentInfo } from "./environment.js";
import type { SolutionInfo } from "./solution.js";
import type { Selection } from "./selection.js";

export function renderFlowList(items: FlowListItem[], solutionId: string): string {
  if (items.length === 0) {
    return `No flows found for solution ${solutionId}`;
  }
  return items
    .map(
      (item) =>
        `${item.name}  workflowid=${item.id}  flowId=${item.flowApiId ?? "?"}  statecode=${item.stateLabel}`
    )
    .join("\n");
}

export function renderFlowNoDefinition(name: string, stateLabel: string, modifiedon: string): string {
  return [`${name}  statecode=${stateLabel}  modifiedon=${modifiedon}`, "(no clientdata / definition present)"].join(
    "\n"
  );
}

export function renderFlowSummary(summary: FlowSummary): string {
  const trigStr = summary.triggerNames.length ? summary.triggerNames.join(", ") : "(none)";
  return [
    summary.name,
    `  statecode:  ${summary.stateLabel}`,
    `  modifiedon: ${summary.modifiedon}`,
    `  trigger(s): ${trigStr}`,
    `  top-level actions: ${summary.actionCount}`,
  ].join("\n");
}

function renderNode(node: ActionTreeNode, depth: number, out: string[]): void {
  const indent = "  ".repeat(depth);
  const runAfterStr = node.runAfter.join(", ");
  const extraStr = node.extras.length ? `  ${node.extras.join(" ")}` : "";
  out.push(`${indent}- ${node.name} [${node.type}] runAfter=[${runAfterStr}]${extraStr}`);

  for (const child of node.children) {
    renderNode(child, depth + 1, out);
  }

  if (node.elseChildren.length > 0) {
    out.push(`${indent}  else:`);
    for (const child of node.elseChildren) {
      renderNode(child, depth + 2, out);
    }
  }

  for (const branch of node.cases) {
    out.push(`${indent}  case ${branch.name}:`);
    for (const child of branch.children) {
      renderNode(child, depth + 2, out);
    }
  }

  if (node.defaultChildren.length > 0) {
    out.push(`${indent}  default:`);
    for (const child of node.defaultChildren) {
      renderNode(child, depth + 2, out);
    }
  }
}

export function renderFlowTree(
  name: string,
  stateLabel: string,
  triggerNames: string[],
  nodes: ActionTreeNode[]
): string {
  const out = [`${name}  (statecode=${stateLabel})`];
  for (const triggerName of triggerNames) {
    out.push(`- ${triggerName} [trigger]`);
  }
  for (const node of nodes) {
    renderNode(node, 0, out);
  }
  return out.join("\n");
}

export function renderJson(value: unknown): string {
  return JSON.stringify(value, null, 2);
}

export function renderRun(view: RunView, showAll: boolean, includeContentLinks: boolean): string {
  const lines = [`Run status: ${view.status}${view.code ? `  code=${view.code}` : ""}`, `  start: ${view.start}`, `  end:   ${view.end}`];

  if (view.actions.length === 0) {
    lines.push("(no actions returned)");
    return lines.join("\n");
  }

  lines.push("");
  lines.push(showAll ? `All ${view.actions.length} action(s):` : "Non-succeeded action(s):");

  const shown = showAll ? view.actions : view.actions.filter((a) => a.status !== "Succeeded");
  if (shown.length === 0) {
    lines.push(showAll ? "  (no actions)" : "  (none — all actions succeeded)");
  }
  for (const action of shown) {
    let line = `  - ${action.name}: ${action.status}`;
    if (action.code) line += ` (${action.code})`;
    if (action.durationMs !== undefined) line += `  [${action.durationMs}ms]`;
    lines.push(line);
    if (action.start || action.end) lines.push(`      start: ${action.start ?? "?"}  end: ${action.end ?? "?"}`);
    if (action.errorMessage) lines.push(`      error: ${action.errorMessage}`);
    if (includeContentLinks && action.inputsUri) lines.push(`      inputs:  ${action.inputsUri}`);
    if (includeContentLinks && action.outputsUri) lines.push(`      outputs: ${action.outputsUri}`);
  }

  return lines.join("\n");
}

export function renderRunList(items: RunListItemView[]): string {
  if (items.length === 0) {
    return "(no runs found)";
  }
  return items
    .map((item) => `${item.runId}  ${item.status}  start=${item.start}  end=${item.end}`)
    .join("\n");
}

export function renderRepetitions(reps: RepetitionView[]): string {
  if (reps.length === 0) {
    return "(no repetitions found — actionName must be a child action inside a Foreach loop or concurrent Scope, not the loop/Scope's own name)";
  }
  const lines = [`${reps.length} repetition(s):`];
  for (const rep of reps) {
    let line = `  - ${rep.name}: ${rep.status}`;
    if (rep.code) line += ` (${rep.code})`;
    if (rep.durationMs !== undefined) line += `  [${rep.durationMs}ms]`;
    lines.push(line);
    if (rep.start || rep.end) lines.push(`      start:   ${rep.start ?? "?"}  end: ${rep.end ?? "?"}`);
    if (rep.errorMessage) lines.push(`      error:   ${rep.errorMessage}`);
    if (rep.inputsUri) lines.push(`      inputs:  ${rep.inputsUri}`);
    if (rep.outputsUri) lines.push(`      outputs: ${rep.outputsUri}`);
  }
  return lines.join("\n");
}

export function renderTrace(entries: TraceEntryView[]): string {
  if (entries.length === 0) {
    return "(no matching trace logs)";
  }
  const lines: string[] = [];
  for (const entry of entries) {
    lines.push(`- [${entry.id}] ${entry.typename}  createdon=${entry.createdon}  duration=${entry.durationMs}ms`);
    if (entry.message) lines.push(`    message:   ${entry.message}`);
    if (entry.exception) lines.push(`    exception: ${entry.exception}`);
  }
  return lines.join("\n");
}

export function renderTraceDetail(entry: TraceDetailView): string {
  const lines: string[] = [
    `${entry.typename}  createdon=${entry.createdon}  duration=${entry.durationMs}ms  id=${entry.id}`,
  ];
  if (entry.message) lines.push(`\nmessage:\n${entry.message}`);
  if (entry.exception) lines.push(`\nexception:\n${entry.exception}`);
  return lines.join("\n");
}

export function renderContent(body: string): string {
  try {
    return renderJson(JSON.parse(body));
  } catch {
    return body;
  }
}

export function renderEnvironments(environments: EnvironmentInfo[]): string {
  if (environments.length === 0) {
    return "(no environments found)";
  }
  return environments.map((env) => `${env.friendlyName}  [${env.id}]  ${env.apiUrl}`).join("\n");
}

export function renderSolutions(solutions: SolutionInfo[]): string {
  if (solutions.length === 0) {
    return "(no solutions found)";
  }
  return solutions.map((sol) => `${sol.friendlyName} (${sol.uniqueName})  [${sol.id}]`).join("\n");
}

export function renderStatus(selection: Selection): string {
  const lines: string[] = [];
  lines.push(
    selection.envId
      ? `environment: ${selection.environmentName ?? selection.envId}  [${selection.envId}]  ${selection.orgUrl}`
      : "environment: (none selected — run pa_use_environment)"
  );
  lines.push(
    selection.solutionId
      ? `solution:    ${selection.solutionName ?? selection.solutionId}  [${selection.solutionId}]`
      : "solution:    (none selected — run pa_use_solution)"
  );
  return lines.join("\n");
}
