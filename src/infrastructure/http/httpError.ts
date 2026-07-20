import { CategorizedError, PermissionError, ResourceNotFoundError, TransientError, ValidationError } from "../../ports/errors.js";

export async function guardedFetch(label: string, url: string, init?: RequestInit): Promise<Response> {
  try {
    return await fetch(url, init);
  } catch (err) {
    const cause = err instanceof Error ? err.message : String(err);
    throw new TransientError(`${label} ${url} failed to connect: ${cause}`);
  }
}

export async function throwForFailedResponse(label: string, url: string, response: Response): Promise<never> {
  const body = await response.text().catch(() => "");
  const message = `${label} ${url} failed: ${response.status} ${response.statusText}\n${body}`;
  throw classifyStatus(response.status, message);
}

function classifyStatus(status: number, message: string): CategorizedError {
  if (status === 404) return new ResourceNotFoundError(message);
  if (status === 401 || status === 403) return new PermissionError(message);
  if (status === 429 || status >= 500) return new TransientError(message);
  return new ValidationError(message);
}
