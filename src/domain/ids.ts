type Brand<T, B extends string> = T & { readonly __brand: B };

export type WorkflowId = Brand<string, "WorkflowId">;
export type FlowApiId = Brand<string, "FlowApiId">;
export type RunId = Brand<string, "RunId">;
export type EnvironmentId = Brand<string, "EnvironmentId">;
export type SolutionId = Brand<string, "SolutionId">;

export const asWorkflowId = (value: string): WorkflowId => value as WorkflowId;
export const asFlowApiId = (value: string): FlowApiId => value as FlowApiId;
export const asRunId = (value: string): RunId => value as RunId;
export const asEnvironmentId = (value: string): EnvironmentId => value as EnvironmentId;
export const asSolutionId = (value: string): SolutionId => value as SolutionId;
