/**
 * Centralized REST API client for PVS Silk S Next.js Frontend.
 */

const CONFIGURED_URL = process.env.NEXT_PUBLIC_API_URL || process.env.NEXT_PUBLIC_API_BASE_URL || "";
const API_BASE_URL = CONFIGURED_URL || "http://localhost:8000/api/v1";

/**
 * Is a backend configured for this build? In production without NEXT_PUBLIC_API_URL we must
 * NOT call localhost (that would hit the visitor's own computer) — calls fail fast instead,
 * and every form falls back to WhatsApp with the visitor's details filled in.
 */
export const API_CONFIGURED = Boolean(CONFIGURED_URL) || process.env.NODE_ENV !== "production";

/** Base URL of the FastAPI backend (no trailing slash). Throws (like a network error) if none is configured. */
export function getApiBase(): string {
  if (!API_CONFIGURED) throw new TypeError("Failed to fetch: online forms are not connected yet");
  return API_BASE_URL.replace(/\/+$/, "");
}

export class ApiError extends Error {
  public status: number;
  public details?: unknown;

  constructor(message: string, status: number, details?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}

interface RequestOptions extends RequestInit {
  params?: Record<string, string | number | boolean | undefined | null>;
}

export async function apiClient<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
  const { params, headers, ...customConfig } = options;

  // Build Query String if params provided
  let url = `${getApiBase()}/${endpoint.replace(/^\/+/, "")}`;
  if (params) {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        searchParams.append(key, String(value));
      }
    });
    const queryString = searchParams.toString();
    if (queryString) {
      url += (url.includes("?") ? "&" : "?") + queryString;
    }
  }

  const config: RequestInit = {
    method: options.method || "GET",
    credentials: options.credentials || "include",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      ...headers,
    },
    ...customConfig,
  };

  try {
    const response = await fetch(url, config);

    if (!response.ok) {
      let errorMessage = `API error ${response.status}: ${response.statusText}`;
      let errorDetails: unknown = null;
      try {
        const errorData = await response.json();
        if (errorData?.error?.message) {
          errorMessage = errorData.error.message;
        } else if (errorData?.detail) {
          errorMessage = typeof errorData.detail === "string" ? errorData.detail : JSON.stringify(errorData.detail);
        }
        errorDetails = errorData;
      } catch {
        // Response was not JSON
      }
      throw new ApiError(errorMessage, response.status, errorDetails);
    }

    // Return JSON
    return (await response.json()) as T;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    throw new ApiError(
      error instanceof Error ? error.message : "Network request failed. Is the backend server running?",
      0,
      error
    );
  }
}
