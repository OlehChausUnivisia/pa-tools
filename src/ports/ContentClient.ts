export interface ContentClient {
  get(url: string): Promise<string>;
}
