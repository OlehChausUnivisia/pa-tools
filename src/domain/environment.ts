export interface RawDiscoveryInstance {
  EnvironmentId?: string;
  FriendlyName?: string;
  ApiUrl?: string;
}

export interface RawDiscoveryResponse {
  value?: RawDiscoveryInstance[];
}

export interface EnvironmentInfo {
  id: string;
  friendlyName: string;
  apiUrl: string;
}

export function buildEnvironmentList(raw: RawDiscoveryResponse): EnvironmentInfo[] {
  return (raw.value ?? [])
    .filter((instance): instance is Required<RawDiscoveryInstance> =>
      Boolean(instance.EnvironmentId && instance.ApiUrl)
    )
    .map((instance) => ({
      id: instance.EnvironmentId,
      friendlyName: instance.FriendlyName ?? instance.EnvironmentId,
      apiUrl: instance.ApiUrl,
    }));
}
