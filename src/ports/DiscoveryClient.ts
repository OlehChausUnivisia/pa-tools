import type { RawDiscoveryResponse } from "../domain/environment.js";

export interface DiscoveryClient {
  listInstances(): Promise<RawDiscoveryResponse>;
}
