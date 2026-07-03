import type { ContentClient } from "../../ports/ContentClient.js";

export class ContentHttpClient implements ContentClient {
  async get(url: string): Promise<string> {
    const response = await fetch(url);
    if (!response.ok) {
      const body = await response.text().catch(() => "");
      throw new Error(`Content GET ${url} failed: ${response.status} ${response.statusText}\n${body}`);
    }
    return response.text();
  }
}
