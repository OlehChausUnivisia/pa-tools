export interface RawRunProperties {
  status?: string;
  code?: string;
  startTime?: string;
  endTime?: string;
}

export interface RawRun {
  properties?: RawRunProperties;
}

export interface RawActionError {
  message?: string;
  code?: string;
}

export interface RawActionResultProperties {
  status?: string;
  code?: string;
  error?: RawActionError;
  inputsLink?: { uri?: string };
  outputsLink?: { uri?: string };
  startTime?: string;
  endTime?: string;
}

export interface RawActionResult {
  name?: string;
  properties?: RawActionResultProperties;
}

export interface RawActionList {
  value?: RawActionResult[];
}

export interface RunActionView {
  name: string;
  status: string;
  code?: string;
  errorMessage?: string;
  inputsUri?: string;
  outputsUri?: string;
  start?: string;
  end?: string;
  durationMs?: number;
}

function durationMs(start: string | undefined, end: string | undefined): number | undefined {
  if (!start || !end) return undefined;
  const ms = new Date(end).getTime() - new Date(start).getTime();
  return Number.isFinite(ms) ? ms : undefined;
}

export interface RunView {
  status: string;
  code?: string;
  start: string;
  end: string;
  actions: RunActionView[];
}

export interface RawRunListItem {
  name?: string;
  properties?: RawRunProperties;
}

export interface RawRunList {
  value?: RawRunListItem[];
}

export interface RunListItemView {
  runId: string;
  status: string;
  start: string;
  end: string;
}

function errorMessage(error: RawActionError | undefined): string | undefined {
  if (!error) return undefined;
  return error.message || error.code || undefined;
}

export function buildRunView(run: RawRun, actionList: RawActionList): RunView {
  const props = run.properties ?? {};
  const actions = (actionList.value ?? []).map((item) => {
    const aprops = item.properties ?? {};
    const view: RunActionView = {
      name: item.name ?? "?",
      status: aprops.status ?? "?",
    };
    if (aprops.code) view.code = aprops.code;
    const message = errorMessage(aprops.error);
    if (message) view.errorMessage = message;
    if (aprops.inputsLink?.uri) view.inputsUri = aprops.inputsLink.uri;
    if (aprops.outputsLink?.uri) view.outputsUri = aprops.outputsLink.uri;
    if (aprops.startTime) view.start = aprops.startTime;
    if (aprops.endTime) view.end = aprops.endTime;
    const duration = durationMs(aprops.startTime, aprops.endTime);
    if (duration !== undefined) view.durationMs = duration;
    return view;
  });

  const view: RunView = {
    status: props.status ?? "?",
    start: props.startTime ?? "?",
    end: props.endTime ?? "?",
    actions,
  };
  if (props.code) view.code = props.code;
  return view;
}

export function buildRunListItems(list: RawRunList, top: number): RunListItemView[] {
  return (list.value ?? []).slice(0, top).map((item) => {
    const props = item.properties ?? {};
    return {
      runId: item.name ?? "?",
      status: props.status ?? "?",
      start: props.startTime ?? "?",
      end: props.endTime ?? "?",
    };
  });
}

export interface RepetitionView {
  name: string;
  status: string;
  code?: string;
  errorMessage?: string;
  inputsUri?: string;
  outputsUri?: string;
  start?: string;
  end?: string;
  durationMs?: number;
}

export function buildRepetitionViews(actionList: RawActionList): RepetitionView[] {
  return (actionList.value ?? []).map((item) => {
    const props = item.properties ?? {};
    const view: RepetitionView = {
      name: item.name ?? "?",
      status: props.status ?? "?",
    };
    if (props.code) view.code = props.code;
    const message = errorMessage(props.error);
    if (message) view.errorMessage = message;
    if (props.inputsLink?.uri) view.inputsUri = props.inputsLink.uri;
    if (props.outputsLink?.uri) view.outputsUri = props.outputsLink.uri;
    if (props.startTime) view.start = props.startTime;
    if (props.endTime) view.end = props.endTime;
    const duration = durationMs(props.startTime, props.endTime);
    if (duration !== undefined) view.durationMs = duration;
    return view;
  });
}
