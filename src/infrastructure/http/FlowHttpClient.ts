import type { FlowClient } from "../../ports/FlowClient.js";
import type { TokenProvider } from "../../ports/TokenProvider.js";
import { guardedFetch, throwForFailedResponse } from "./httpError.js";

const FLOW_RESOURCE = "https://service.flow.microsoft.com/";

export class FlowHttpClient implements FlowClient {
  constructor(private readonly tokenProvider: TokenProvider) {}

  async get<T>(envId: string, path: string): Promise<T> {
    const token = await this.tokenProvider.getToken(FLOW_RESOURCE);
    const base = `https://api.flow.microsoft.com/providers/Microsoft.ProcessSimple/environments/${envId}/`;
    let url = `${base}${path.replace(/^\/+/, "")}`;
    url += url.includes("api-version=") ? "" : url.includes("?") ? "&api-version=2016-11-01" : "?api-version=2016-11-01";
    url = url.replace(/ /g, "%20");

    const response = await guardedFetch("Flow GET", url, {
      headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
    });

    if (!response.ok) {
      await throwForFailedResponse("Flow GET", url, response);
    }

    return (await response.json()) as T;
  }
}
