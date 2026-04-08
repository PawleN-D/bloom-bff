import type { Context } from "hono";
import { HttpError } from "./errors";
import { extractData } from "./data";
import type { AppEnv } from "../../types";

type QueryValue = string | number | boolean | null | undefined;
type QueryParams = Record<string, QueryValue>;

type RequestOptions = {
  query?: QueryParams;
  retries?: number;
  timeoutMs?: number;
};

const toNumberOr = (value: string | undefined, fallback: number) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

export class UpstreamClient {
  private c: Context<AppEnv>;

  constructor(c: Context<AppEnv>) {
    this.c = c;
  }

  async get<T>(path: string, options?: RequestOptions): Promise<T> {
    const baseUrl = this.c.env.BLOOM_API_URL;
    if (!baseUrl) {
      throw new HttpError(500, "BLOOM_API_URL is not configured");
    }

    const retries = options?.retries ?? toNumberOr(this.c.env.UPSTREAM_RETRIES, 1);
    const timeoutMs = options?.timeoutMs ?? toNumberOr(this.c.env.UPSTREAM_TIMEOUT_MS, 8000);

    const url = new URL(path, baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`);
    if (options?.query) {
      Object.entries(options.query).forEach(([key, value]) => {
        if (value === undefined || value === null || value === "") return;
        url.searchParams.set(key, String(value));
      });
    }

    let lastError: unknown;
    const start = Date.now();

    for (let attempt = 0; attempt <= retries; attempt += 1) {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

      try {
        const response = await fetch(url.toString(), {
          method: "GET",
          headers: {
            Authorization: this.c.get("authToken"),
            "x-tenant": this.c.get("tenant"),
            "x-request-id": this.c.get("requestId"),
          },
          signal: controller.signal,
        });
        clearTimeout(timeoutId);

        const durationMs = Date.now() - start;

        if (!response.ok) {
          const body = await response.text();
          this.logRequest(url, response.status, durationMs, attempt, false);
          if (response.status >= 500 && attempt < retries) {
            continue;
          }
          throw new HttpError(response.status, "Upstream request failed", {
            path,
            upstreamStatus: response.status,
            upstreamBody: body.slice(0, 500),
          });
        }

        const payload = await response.json();
        this.logRequest(url, response.status, durationMs, attempt, true);
        return extractData<T>(payload);
      } catch (error) {
        clearTimeout(timeoutId);
        lastError = error;
        const durationMs = Date.now() - start;
        this.logRequest(url, 0, durationMs, attempt, false);
        if (attempt < retries) {
          continue;
        }
      }
    }

    if (lastError instanceof HttpError) {
      throw lastError;
    }

    throw new HttpError(502, "Failed to reach upstream service", {
      path,
      reason: String(lastError),
    });
  }

  private logRequest(
    url: URL,
    status: number,
    durationMs: number,
    attempt: number,
    success: boolean
  ) {
    console.log(
      JSON.stringify({
        service: "bloom-bff",
        requestId: this.c.get("requestId"),
        route: this.c.req.path,
        upstream: url.pathname,
        tenant: this.c.get("tenant"),
        status,
        durationMs,
        attempt,
        success,
      })
    );
  }
}
