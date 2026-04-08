import { afterEach, describe, expect, it, vi } from "vitest";
import app from "../src/index";

const env = {
  BLOOM_API_URL: "https://api.example.test",
  CORS_ALLOWED_ORIGINS: "http://localhost:3000",
  UPSTREAM_TIMEOUT_MS: "8000",
  UPSTREAM_RETRIES: "1",
};

const baseHeaders = {
  Authorization: "Bearer token",
  "x-tenant": "acme",
};

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("bloom-bff", () => {
  it("returns 401 when auth header is missing", async () => {
    const res = await app.request(
      "/v1/tasks/bootstrap",
      {
        headers: {
          "x-tenant": "acme",
        },
      },
      env
    );

    expect(res.status).toBe(401);
  });

  it("returns tasks bootstrap payload for manager role", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input);
        if (url.includes("/api/auth/me")) {
          return Response.json({ data: { role: "MANAGER" } });
        }
        if (url.includes("/api/tasks")) {
          return Response.json({
            data: [
              {
                id: "task_1",
                title: "Medication",
                priority: "HIGH",
                category: "MEDICATION",
                dueDate: "2026-04-07T09:00:00.000Z",
              },
            ],
          });
        }
        if (url.includes("/api/clients")) {
          return Response.json({
            data: [{ id: "client_1", firstName: "Jane", lastName: "Doe" }],
          });
        }
        if (url.includes("/api/users")) {
          return Response.json({
            data: [{ id: "worker_1", firstName: "Alex", lastName: "Ng", role: "WORKER" }],
          });
        }
        return new Response("Not found", { status: 404 });
      })
    );

    const res = await app.request(
      "/v1/tasks/bootstrap",
      {
        headers: baseHeaders,
      },
      env
    );

    expect(res.status).toBe(200);
    const body = (await res.json()) as {
      data: { tasks: unknown[]; clients: unknown[]; workers: unknown[] };
    };
    expect(body.data.tasks).toHaveLength(1);
    expect(body.data.clients).toHaveLength(1);
    expect(body.data.workers).toHaveLength(1);
  });

  it("validates roster query params", async () => {
    const res = await app.request(
      "/v1/roster/bootstrap?startDate=bad&endDate=bad",
      {
        headers: baseHeaders,
      },
      env
    );

    expect(res.status).toBe(400);
  });

  it("limits worker dashboard notes to 5 items", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input);
        if (url.includes("/api/auth/me")) {
          return Response.json({ data: { id: "u1", role: "WORKER", firstName: "Sam" } });
        }
        if (url.includes("/api/tasks")) {
          return Response.json({ data: [] });
        }
        if (url.includes("/api/notes")) {
          return Response.json({
            data: Array.from({ length: 8 }, (_, idx) => ({
              id: `n_${idx}`,
              content: `note ${idx}`,
              createdAt: "2026-04-07T09:00:00.000Z",
            })),
          });
        }
        return new Response("Not found", { status: 404 });
      })
    );

    const res = await app.request(
      "/v1/dashboard/worker",
      {
        headers: baseHeaders,
      },
      env
    );
    expect(res.status).toBe(200);
    const body = (await res.json()) as { data: { recentNotes: unknown[] } };
    expect(body.data.recentNotes).toHaveLength(5);
  });
});
