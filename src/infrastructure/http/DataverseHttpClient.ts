import type { DataverseClient } from "../../ports/DataverseClient.js";
import type { TokenProvider } from "../../ports/TokenProvider.js";

export class DataverseHttpClient implements DataverseClient {
  constructor(private readonly tokenProvider: TokenProvider) {}

  async get<T>(orgUrl: string, path: string): Promise<T> {
    const base = orgUrl.replace(/\/+$/, "");
    const token = await this.tokenProvider.getToken(`${base}/`);
    const url = `${base}/api/data/v9.2/${path.replace(/^\/+/, "")}`.replace(/ /g, "%20");

    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
        "OData-MaxVersion": "4.0",
        "OData-Version": "4.0",
      },
    });

    if (!response.ok) {
      const body = await response.text().catch(() => "");
      throw new Error(`Dataverse GET ${url} failed: ${response.status} ${response.statusText}\n${body}`);
    }

    return (await response.json()) as T;
  }
}
