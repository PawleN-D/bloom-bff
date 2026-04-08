# bloom-bff

Backend-for-Frontend service for Bloom, built with Hono on Cloudflare Workers.

## Endpoints (Phase 1)

- `GET /v1/tasks/bootstrap`
- `GET /v1/dashboard/worker`
- `GET /v1/dashboard/manager`
- `GET /v1/roster/bootstrap?startDate&endDate`
- `GET /v1/notes/bootstrap`

All `/v1/*` routes require:

- `Authorization: Bearer <token>`
- `x-tenant: <tenant-slug>`

## Local development

```bash
npm install
npm run dev
```

## Environment variables

- `BLOOM_API_URL`: Upstream bloom-api base URL
- `CORS_ALLOWED_ORIGINS`: Comma-separated list of allowed frontend origins
- `UPSTREAM_TIMEOUT_MS`: Timeout per upstream request
- `UPSTREAM_RETRIES`: Retry count for idempotent upstream reads

## Testing

```bash
npm run test
```
