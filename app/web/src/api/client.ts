export interface ApiClientOptions {
  baseUrl?: string;
  getToken?: () => Promise<string | null> | string | null;
}

export class ApiClient {
  private readonly baseUrl: string;
  private readonly getToken?: ApiClientOptions["getToken"];

  constructor(options: ApiClientOptions = {}) {
    this.baseUrl = options.baseUrl ?? (import.meta.env.VITE_API_URL ?? "http://localhost:3000");
    this.getToken = options.getToken;
  }

  async request<T>(path: string, init: RequestInit = {}): Promise<T> {
    const url = this.composeUrl(path);
    const headers = new Headers(init.headers);
    headers.set("Accept", "application/json");

    if (!headers.has("Content-Type") && init.body) {
      headers.set("Content-Type", "application/json");
    }

    const token = this.getToken ? await this.getToken() : null;
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }

    const response = await fetch(url, { ...init, headers });
    if (response.status === 401 || response.status === 403) {
      throw new ApiError(response.status, "unauthorized", "Authentication required");
    }

    const payload = await response.json().catch(() => ({}));

    if (!response.ok) {
      const errorPayload = payload?.error ?? {};
      throw new ApiError(response.status, errorPayload.code ?? "unknown_error", errorPayload.message ?? "Request failed", errorPayload.details);
    }

    return payload as T;
  }

  private composeUrl(path: string) {
    if (path.startsWith("http")) {
      return path;
    }
    return `${this.baseUrl}${path.startsWith("/") ? path : `/${path}`}`;
  }
}

export class ApiError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly details?: unknown;

  constructor(statusCode: number, code: string, message: string, details?: unknown) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}
