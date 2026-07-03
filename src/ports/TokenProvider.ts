export interface TokenProvider {
  getToken(resource: string): Promise<string>;
}
