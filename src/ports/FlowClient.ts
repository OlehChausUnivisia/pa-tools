export interface FlowClient {
  get<T>(envId: string, path: string): Promise<T>;
}
