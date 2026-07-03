import type { ContentClient } from "../ports/ContentClient.js";

export class ContentService {
  constructor(private readonly contentClient: ContentClient) {}

  async fetchContent(url: string): Promise<string> {
    return this.contentClient.get(url);
  }
}
