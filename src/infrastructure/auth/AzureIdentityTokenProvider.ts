import type { TokenCredential } from "@azure/identity";
import type { TokenProvider } from "../../ports/TokenProvider.js";

export const AZURE_CLI_PUBLIC_CLIENT_ID = "04b07795-8ddb-461a-bbee-02f9e1bf7b46";

export class AzureIdentityTokenProvider implements TokenProvider {
  constructor(private readonly credential: TokenCredential) {}

  async getToken(resource: string): Promise<string> {
    const scope = `${resource.replace(/\/+$/, "")}/.default`;
    const token = await this.credential.getToken(scope);
    if (!token) {
      throw new Error(`Failed to acquire a token for resource ${resource}`);
    }
    return token.token;
  }
}
