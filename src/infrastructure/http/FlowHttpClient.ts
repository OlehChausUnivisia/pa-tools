import { ResourceNotFoundError } from "../../ports/errors.js";
import type { FlowClient } from "../../ports/FlowClient.js";
import type { TokenProvider } from "../../ports/TokenProvider.js";

const FLOW_RESOURCE = "https://service.flow.microsoft.com/";

export class FlowHttpClient implements FlowClient {
  constructor(private readonly tokenProvider: TokenProvider) {}

  async get<T>(envId: string, path: string): Promise<T> {
    const token = await this.tokenProvider.getToken(FLOW_RESOURCE);
    const base = `https://api.flow.microsoft.com/providers/Microsoft.ProcessSimple/environments/${envId}/`;
    let url = `${base}${path.replace(/^\/+/, "")}`;
    url += url.includes("api-version=") ? "" : url.includes("?") ? "&api-version=2016-11-01" : "?api-version=2016-11-01";
    url = url.replace(/ /g, "%20");

    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
    });

    if (!response.ok) {
      const body = await response.text().catch(() => "");
      const message = `Flow GET ${url} failed: ${response.status} ${response.statusText}\n${body}`;
      if (response.status === 404) throw new ResourceNotFoundError(message);
      throw new Error(message);
    }

    return (await response.json()) as T;
  }
}
