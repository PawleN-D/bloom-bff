import type { Context } from "hono";
import { ZodError } from "zod";
import type { AppEnv } from "../../types";

export class HttpError extends Error {
  status: number;
  details?: unknown;

  constructor(status: number, message: string, details?: unknown) {
    super(message);
    this.name = "HttpError";
    this.status = status;
    this.details = details;
  }
}

export const normalizeErrorResponse = (c: Context<AppEnv>, error: unknown) => {
  if (error instanceof HttpError) {
    c.status(error.status as any);
    return c.json(
      {
        error: error.message,
        details: error.details,
        requestId: c.get("requestId"),
      }
    );
  }

  if (error instanceof ZodError) {
    c.status(400);
    return c.json(
      {
        error: "Validation failed",
        details: error.flatten(),
        requestId: c.get("requestId"),
      }
    );
  }

  console.error("Unhandled BFF error", error);
  c.status(500);
  return c.json(
    {
      error: "Internal server error",
      requestId: c.get("requestId"),
    }
  );
};
