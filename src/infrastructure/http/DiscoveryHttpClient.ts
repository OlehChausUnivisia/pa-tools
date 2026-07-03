import type { RawDiscoveryResponse } from "../../domain/environment.js";
import type { DiscoveryClient } from "../../ports/DiscoveryClient.js";
import type { TokenProvider } from "../../ports/TokenProvider.js";

const DISCOVERY_RESOURCE = "https://globaldisco.crm.dynamics.com/";
const DISCOVERY_URL = `${DISCOVERY_RESOURCE}api/discovery/v2.0/Instances`;

export class DiscoveryHttpClient implements DiscoveryClient {
  constructor(private readonly tokenProvider: TokenProvider) {}

  async listInstances(): Promise<RawDiscoveryResponse> {
    const token = await this.tokenProvider.getToken(DISCOVERY_RESOURCE);
    const response = await fetch(DISCOVERY_URL, {
      headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
    });

    if (!response.ok) {
      const body = await response.text().catch(() => "");
      throw new Error(`Discovery GET ${DISCOVERY_URL} failed: ${response.status} ${response.statusText}\n${body}`);
    }

    return (await response.json()) as RawDiscoveryResponse;
  }
}
