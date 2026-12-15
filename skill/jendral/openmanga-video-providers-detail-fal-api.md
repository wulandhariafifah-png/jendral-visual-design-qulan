# fal.ai headers, webhooks and errors

Detail for `upstream/pr0h0__OpenManga/docs/VIDEO_PROVIDERS.md`. Researched 2026-10-13 from public docs only; prices and availability are as of that date. Open this file when implementing fal webhooks, signature checks, queue headers, or exact error-type handling.

## Useful queue headers (from the queue doc)

| Header | Effect |
|---|---|
| `X-Fal-Request-Start-Timeout: <seconds>` | Server-side deadline before processing starts. When it passes, the server returns 504 with `X-Fal-Request-Timeout-Type: user` and does not retry. |
| `X-Fal-No-Retry: 1` | Disables automatic retries. By default, a 503, 504 or connection error is re-queued and retried up to 10 times. |
| `X-Fal-Queue-Priority: normal\|low` | Queue priority. |
| `X-Fal-Store-IO: 0` | Stops fal from storing the JSON payloads, which are otherwise kept for 30 days. |
| `X-Fal-Object-Lifecycle-Preference: {"expiration_duration_seconds": N}` | Sets how long output media lives. `null` means no expiry. |

## Webhooks (https://fal.ai/docs/model-apis/model-endpoints/webhooks)
- Pass the webhook as a query parameter: `POST https://queue.fal.run/<id>?fal_webhook=https://your.host/hook`.
- The POST body is `{request_id, gateway_request_id, status: "OK"|"ERROR", payload, error?, payload_error?}`.
  - On `ERROR`, `error` looks like `"Invalid status code: 422"` and `payload` holds the error `detail`.
  - If the result is not valid JSON, `payload` is `null` and `payload_error` explains why.
- Your endpoint must return 2xx.
  - The first delivery attempt times out after 15 s. Retries time out after 120 s.
  - Retries continue for up to 31 attempts, until the stored result expires. That is about 1 h after completion, or about 6 min for results of 10 KB or more.
  - A `3xx` response is a permanent failure.
  - URLs that resolve to private or loopback IPs are dropped.
- **Make the handler idempotent on `request_id`.**
- Signature check:
  - Headers: `X-Fal-Webhook-Request-Id`, `X-Fal-Webhook-User-Id`, `X-Fal-Webhook-Timestamp`, `X-Fal-Webhook-Signature` (hex).
  - Signed message: `request_id\nuser_id\ntimestamp\nhex(sha256(raw body))`, verified with ED25519.
  - Public keys: JWKS at `https://rest.fal.ai/.well-known/jwks.json`.
  - Allowed clock skew is ±300 s.

## Errors
**Model or validation errors** (https://fal.ai/docs/model-apis/errors):
- The body is `{"detail": [ {loc, msg, type, url, ctx?, input?, categories?} ]}`. Check the `X-Fal-Needs-Retry` header.
- `type` values:

| `type` | Status | Notes |
|---|---|---|
| `internal_server_error` | 500 | |
| `generation_timeout` | 504 | |
| `downstream_service_error` | 500 | |
| `downstream_service_unavailable` | 500 | Partner API down |
| `content_policy_violation` | 422 | Not retryable. `categories` may include `sexual`, `violence`, `model_moderated` and others. |
| `no_media_generated` | 422 | |
| `value_error`, `input_value_error`, `missing` | 422 | |
| `image_too_small`, `image_too_large` | 422 | `ctx` gives the min or max dimensions. |
| Pydantic types (`enum`, `string_type`, …) | 422 | Passed through as-is. |

- **Rely on `type`, never parse `msg`.**

**Request or infrastructure errors** (https://fal.ai/docs/documentation/model-apis/request-errors):
- The body is `{detail, error_type}`.
- `error_type` values:
  - `request_timeout` (504) and `startup_timeout` (504).
  - `runner_*` (5xx): transient, so retry.
  - `client_cancelled` (499).
  - `bad_request` (400).
  - `internal_error` (500).

