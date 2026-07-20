import type { RawDiscoveryResponse } from "../../domain/environment.js";
import type { DiscoveryClient } from "../../ports/DiscoveryClient.js";
import type { TokenProvider } from "../../ports/TokenProvider.js";
import { guardedFetch, throwForFailedResponse } from "./httpError.js";

const DISCOVERY_RESOURCE = "https://globaldisco.crm.dynamics.com/";
const DISCOVERY_URL = `${DISCOVERY_RESOURCE}api/discovery/v2.0/Instances`;

export class DiscoveryHttpClient implements DiscoveryClient {
  constructor(private readonly tokenProvider: TokenProvider) {}

  async listInstances(): Promise<RawDiscoveryResponse> {
    const token = await this.tokenProvider.getToken(DISCOVERY_RESOURCE);
    const response = await guardedFetch("Discovery GET", DISCOVERY_URL, {
      headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
    });

    if (!response.ok) {
      await throwForFailedResponse("Discovery GET", DISCOVERY_URL, response);
    }

    return (await response.json()) as RawDiscoveryResponse;
  }
}
