export type Bindings = {
  BLOOM_API_URL: string;
  CORS_ALLOWED_ORIGINS?: string;
  UPSTREAM_TIMEOUT_MS?: string;
  UPSTREAM_RETRIES?: string;
};

export type Variables = {
  requestId: string;
  authToken: string;
  tenant: string;
};

export type AppEnv = {
  Bindings: Bindings;
  Variables: Variables;
};
