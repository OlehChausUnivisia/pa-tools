export interface RawActionNode {
  type?: string;
  runAfter?: Record<string, unknown>;
  actions?: Record<string, RawActionNode>;
  else?: RawBranch;
  cases?: Record<string, RawBranch>;
  default?: RawBranch;
  runtimeConfiguration?: { concurrency?: { repetitions?: number | null } };
  operationOptions?: string;
  [key: string]: unknown;
}

export interface RawBranch {
  actions?: Record<string, RawActionNode>;
}

export interface FlowDefinition {
  triggers?: Record<string, RawActionNode>;
  actions?: Record<string, RawActionNode>;
}

export interface RawWorkflow {
  name?: string;
  statecode?: number;
  modifiedon?: string;
  clientdata?: string;
}

const STATE_LABELS: Record<number, string> = { 0: "Draft", 1: "Activated" };

export function stateLabel(statecode: number | undefined): string {
  if (statecode === undefined) return "?";
  return STATE_LABELS[statecode] ?? String(statecode);
}

export function parseDefinition(clientdataRaw: string): FlowDefinition {
  const parsed = JSON.parse(clientdataRaw) as { properties?: { definition?: FlowDefinition } };
  return parsed.properties?.definition ?? {};
}

export interface FlowListItem {
  id: string;
  name: string;
  stateLabel: string;
  flowApiId?: string;
}

export interface RawFlowApiListItem {
  name?: string;
  properties?: { displayName?: string };
}

export interface RawFlowApiList {
  value?: RawFlowApiListItem[];
}

export function attachFlowApiIds(items: FlowListItem[], flowApiList: RawFlowApiList): FlowListItem[] {
  const flowApiIdByDisplayName = new Map<string, string>();
  for (const entry of flowApiList.value ?? []) {
    if (entry.name && entry.properties?.displayName) {
      flowApiIdByDisplayName.set(entry.properties.displayName, entry.name);
    }
  }

  return items.map((item) => {
    const flowApiId = flowApiIdByDisplayName.get(item.name);
    return flowApiId ? { ...item, flowApiId } : item;
  });
}

export interface FlowSummary {
  name: string;
  stateLabel: string;
  modifiedon: string;
  triggerNames: string[];
  actionCount: number;
}

export function buildFlowSummary(workflow: RawWorkflow, definition: FlowDefinition): FlowSummary {
  return {
    name: workflow.name ?? "<unknown>",
    stateLabel: stateLabel(workflow.statecode),
    modifiedon: workflow.modifiedon ?? "?",
    triggerNames: Object.keys(definition.triggers ?? {}),
    actionCount: Object.keys(definition.actions ?? {}).length,
  };
}

export interface ActionTreeNode {
  name: string;
  type: string;
  runAfter: string[];
  extras: string[];
  children: ActionTreeNode[];
  elseChildren: ActionTreeNode[];
  cases: { name: string; children: ActionTreeNode[] }[];
  defaultChildren: ActionTreeNode[];
}

function nodeExtras(node: RawActionNode): string[] {
  const extras: string[] = [];
  const repetitions = node.runtimeConfiguration?.concurrency?.repetitions;
  if (repetitions !== undefined && repetitions !== null) {
    extras.push(`concurrency=${repetitions}`);
  }
  if (node.operationOptions) {
    extras.push(`operationOptions=${node.operationOptions}`);
  }
  return extras;
}

function buildNodes(
  entries: Record<string, RawActionNode> | undefined,
  seen: Set<RawActionNode>
): ActionTreeNode[] {
  if (!entries) return [];
  const nodes: ActionTreeNode[] = [];
  for (const [name, node] of Object.entries(entries)) {
    const built = buildNode(name, node, seen);
    if (built) nodes.push(built);
  }
  return nodes;
}

function buildNode(name: string, node: RawActionNode, seen: Set<RawActionNode>): ActionTreeNode | undefined {
  if (seen.has(node)) return undefined;
  seen.add(node);

  const cases = Object.entries(node.cases ?? {}).map(([caseName, branch]) => ({
    name: caseName,
    children: buildNodes(branch.actions, seen),
  }));

  return {
    name,
    type: node.type ?? "?",
    runAfter: Object.keys(node.runAfter ?? {}),
    extras: nodeExtras(node),
    children: buildNodes(node.actions, seen),
    elseChildren: buildNodes(node.else?.actions, seen),
    cases,
    defaultChildren: buildNodes(node.default?.actions, seen),
  };
}

export function buildActionTree(actions: Record<string, RawActionNode> | undefined): ActionTreeNode[] {
  return buildNodes(actions, new Set());
}

function searchNode(node: RawActionNode, actionName: string): RawActionNode | undefined {
  const children = node.actions;
  if (children) {
    if (Object.prototype.hasOwnProperty.call(children, actionName)) {
      return children[actionName];
    }
    for (const child of Object.values(children)) {
      const found = searchNode(child, actionName);
      if (found) return found;
    }
  }
  for (const branch of [node.else, node.default]) {
    if (branch?.actions) {
      const found = searchNode({ actions: branch.actions }, actionName);
      if (found) return found;
    }
  }
  if (node.cases) {
    for (const branch of Object.values(node.cases)) {
      if (branch.actions) {
        const found = searchNode({ actions: branch.actions }, actionName);
        if (found) return found;
      }
    }
  }
  return undefined;
}

export function findAction(
  actions: Record<string, RawActionNode> | undefined,
  actionName: string
): RawActionNode | undefined {
  if (!actions) return undefined;
  if (Object.prototype.hasOwnProperty.call(actions, actionName)) {
    return actions[actionName];
  }
  for (const node of Object.values(actions)) {
    const found = searchNode(node, actionName);
    if (found) return found;
  }
  return undefined;
}
