export interface DataverseClient {
  get<T>(orgUrl: string, path: string): Promise<T>;
}
