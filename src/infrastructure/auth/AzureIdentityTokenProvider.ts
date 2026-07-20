import type { TokenCredential } from "@azure/identity";
import { PermissionError } from "../../ports/errors.js";
import type { TokenProvider } from "../../ports/TokenProvider.js";

export const AZURE_CLI_PUBLIC_CLIENT_ID = "04b07795-8ddb-461a-bbee-02f9e1bf7b46";

export class AzureIdentityTokenProvider implements TokenProvider {
  constructor(private readonly credential: TokenCredential) {}

  async getToken(resource: string): Promise<string> {
    const scope = `${resource.replace(/\/+$/, "")}/.default`;
    let token;
    try {
      token = await this.credential.getToken(scope);
    } catch (err) {
      const cause = err instanceof Error ? err.message : String(err);
      throw new PermissionError(`Failed to acquire a token for resource ${resource}: ${cause}. Run "az login" and retry.`);
    }
    if (!token) {
      throw new PermissionError(`Failed to acquire a token for resource ${resource}. Run "az login" and retry.`);
    }
    return token.token;
  }
}
