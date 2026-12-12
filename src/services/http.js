import { ApiError, NetworkError, TimeoutError } from "./errors";
import { TIMEOUT_MS } from "../constants";

export async function fetchJSON(url, { timeoutMs = TIMEOUT_MS, signal } = {}) {
  const controller = new AbortController();
  const reminderId = setTimeout(() => {
    controller.abort();
  }, timeoutMs);

  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) {
       throw new ApiError(response.statusText, response.status, response.url);
    }
    return await response.json();
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    } else if (error.name === "AbortError") {
      throw new TimeoutError("The service is slow. Try again.");
    } else {
      throw new NetworkError("Network Issue, Try again.");
    }
  } finally {
    clearTimeout(reminderId);
  }
}
