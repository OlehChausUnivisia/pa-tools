import type { ContentClient } from "../../ports/ContentClient.js";
import { guardedFetch, throwForFailedResponse } from "./httpError.js";

export class ContentHttpClient implements ContentClient {
  async get(url: string): Promise<string> {
    const response = await guardedFetch("Content GET", url);
    if (!response.ok) {
      await throwForFailedResponse("Content GET", url, response);
    }
    return response.text();
  }
}
