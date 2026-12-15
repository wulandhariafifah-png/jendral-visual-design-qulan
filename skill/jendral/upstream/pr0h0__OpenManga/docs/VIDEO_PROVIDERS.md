# AI video providers: API facts behind the adapters (researched 2026-10-13)

Sources were public docs only. Nothing was signed up for, no paid calls, no credentials. Prices and availability are as researched on 2026-10-13. Where the docs are ambiguous or a claim is an inference, it is marked **[ambiguous]** or **[inferred]**.

Refreshing: every fal model has a machine-readable page at `https://fal.ai/models/<endpoint-id>/llms.txt` with pricing, input schema and output schema, an OpenAPI version at `https://fal.ai/api/openapi/queue/openapi.json?endpoint_id=<endpoint-id>`, and its API page at `https://fal.ai/models/<endpoint-id>/api`. The public catalog is at `https://api.fal.ai/v1/models?category=image-to-video` (paginated with `cursor`; no key needed, but rate-limited). Fal's docs index is https://fal.ai/docs/llms.txt, and every docs page is also served as `.md`.

## Adapter decisions

1. **Use fal as the primary provider.** Submit to `queue.fal.run`, store the returned `status_url`, `response_url` and `cancel_url`, and poll status with `?logs=1` on a backoff. On `COMPLETED`, check `error`/`error_type` first; otherwise GET the response and download `video.url` straight away. Upload input images to the fal CDN, or pass our own public URL if one is reachable.
2. **Send every enum explicitly:** `duration`, `generate_audio: false`, and `resolution`. Defaults are often the expensive option: `1080p` on Wan 2.5, 2.6 and 3.0; audio on for Kling 2.6/3, Veo and Seedance; `duration: "auto"` on Seedance 2.0.
3. **Compute cost at submit time** from a per-model formula (per second × resolution × audio, per clip, or per token). Fal does not return cost inline; reconcile later through billing-events if needed.
4. **Model each endpoint as a small record:** endpoint id, image field name, end-frame field name, duration enum and type, resolution enum, aspect-ratio enum, and audio flag name. Field names differ: start image `image_url` vs `start_image_url`; end image `end_image_url` vs `tail_image_url` vs `last_frame_url`; duration `"5"` vs `"5s"` vs `5`; audio flag `generate_audio` vs `audio` vs `generate_audio_switch`.
5. **Gemini Veo direct is worth adding as a second provider:** cheaper than fal's audio rate, no fal account needed. Its image is `inlineData` base64, polling uses the operation name, the download needs the API key, and videos are deleted after 2 days.

## 1. fal.ai (priority)

### Auth and queue API

Auth header: `Authorization: Key $FAL_KEY` (the scheme is `Key`, not `Bearer`). Queue docs: https://fal.ai/docs/documentation/model-apis/inference/queue (same at https://fal.ai/docs/model-apis/model-endpoints/queue).

- **Submit:** `POST https://queue.fal.run/<endpoint-id>` with the model input as the JSON body. The response carries `request_id`, `response_url` (ends in `/response`), `status_url`, `cancel_url`, and `queue_position`.
- **Status:** `GET https://queue.fal.run/<id>/requests/{request_id}/status`; add `?logs=1` for runner logs. States are only `IN_QUEUE` (carries `queue_position`), `IN_PROGRESS` (carries `logs: [{message, timestamp}]`), and `COMPLETED` (carries `logs` and `metrics.inference_time` in seconds). **Failures also end in `COMPLETED`**, with `error` (human-readable) and `error_type` (machine-readable); always check for `error` before fetching the result. There is also an SSE stream, `GET .../requests/{id}/status/stream?logs=1` (`text/event-stream`), open until `COMPLETED`.
- **Result:** `GET https://queue.fal.run/<id>/requests/{request_id}`.
- **Cancel:** `PUT https://queue.fal.run/<id>/requests/{request_id}/cancel` → `202 {"status":"CANCELLATION_REQUESTED"}` (if already running it may still complete), `400 {"status":"ALREADY_COMPLETED"}`, or `404 {"status":"NOT_FOUND"}`.
- **Path gotcha [ambiguous]:** for multi-segment ids such as `fal-ai/kling-video/v3/pro/image-to-video`, the official JS client (`@fal-ai/client@1.10.1`, `src/queue.js`) builds status/result/cancel URLs from only `owner/alias` (e.g. `https://queue.fal.run/fal-ai/kling-video/requests/{id}/status`), while the per-model OpenAPI lists the full path. Store and use the URLs submit returns; don't rebuild them. Sources: https://cdn.jsdelivr.net/npm/@fal-ai/client@1.10.1/src/queue.js and https://fal.ai/api/openapi/queue/openapi.json?endpoint_id=fal-ai/kling-video/v3/pro/image-to-video
- The queue has no size limit and requests are never dropped. Useful headers (`X-Fal-Request-Start-Timeout`, `X-Fal-No-Retry`, `X-Fal-Queue-Priority`, `X-Fal-Store-IO`, `X-Fal-Object-Lifecycle-Preference`) are tabled in the fal API detail file.

**Webhooks** are optional: our app is self-hosted behind cloudflared, so polling is simpler and enough. If ever used, pass `?fal_webhook=https://your.host/hook` on submit, make the handler idempotent on `request_id`, return 2xx, and verify the ED25519 signature; delivery retries, timeouts, body shape and signature details are in the fal API detail file.

### Errors, concurrency, billing on failure

- Model/validation errors: body `{"detail": [{loc, msg, type, url, ctx?, input?, categories?}]}`; check the `X-Fal-Needs-Retry` header and **rely on `type`, never parse `msg`**. `content_policy_violation` (422, not retryable; `categories` may include `sexual`, `violence`, `model_moderated`), `no_media_generated`, `value_error`/`input_value_error`/`missing`, `image_too_small`/`image_too_large` (422; `ctx` gives min/max dimensions) and Pydantic types are 422; `internal_server_error`/`downstream_service_error`/`downstream_service_unavailable` are 500; `generation_timeout` is 504. Source: https://fal.ai/docs/model-apis/errors
- Request/infrastructure errors: body `{detail, error_type}` — `request_timeout`/`startup_timeout` (504), `runner_*` (5xx, transient, retry), `client_cancelled` (499), `bad_request` (400), `internal_error` (500). Source: https://fal.ai/docs/documentation/model-apis/request-errors
- Concurrency (https://fal.ai/docs/model-apis/rate-limits): new accounts run **2 concurrent** `IN_PROGRESS` requests; self-serve limits rise to **40** as credits are bought. With the queue, extra requests wait in `IN_QUEUE` and are never rejected. On direct `fal.run` you get `429` type `concurrent_requests_limit` with `X-Fal-needs-retry: 1`. Fal may also apply per-endpoint limits on popular models.
- Billing on failure (https://fal.ai/docs/model-apis/faq): 5xx errors are never charged; 422 errors may still be charged if a runner spent GPU time before the error was found; cold starts are not charged.

### Passing the input image

Source: https://fal.ai/docs/documentation/model-apis/fal-cdn

1. **Public URL:** any HTTPS URL needing no cookies or auth headers; presigned S3/GCS/R2 URLs work, URLs needing an `Authorization` header do not.
2. **Data URI:** `data:image/png;base64,...` — "some models" accept it (Wan 2.5/2.6 say so explicitly); fal says it is "not recommended for files larger than a few KB".
3. **fal CDN upload (recommended; raw HTTP flow from `@fal-ai/client` `src/storage.js`):** `POST https://rest.fal.ai/storage/upload/initiate?storage_type=fal-cdn-v3` with `Authorization: Key …` and body `{"content_type":"image/png","file_name":"x.png"}` returns `{upload_url, file_url}`; `PUT <upload_url>` with the raw bytes and `Content-Type`; use `file_url` (e.g. `https://v3b.fal.media/files/b/...`) as `image_url`. Files over 90 MB use `initiate-multipart` in 10 MB parts (irrelevant for images). An optional `X-Fal-Object-Lifecycle` header on upload sets expiry. **[inferred]** This is an internal client endpoint, not a documented REST API — pin to the client's behaviour, or use `@fal-ai/client`'s `fal.storage.upload(blob)`.

Size limits are per model (the upload level has none) and are in each catalogue row; examples: Seedance 2.0 JPEG/PNG/WebP ≤30 MB; Kling 3 turbo jpg/png ≤50 MB, ≥300 px per side, aspect ratio 1:2.5–2.5:1; Wan 2.7 ≤20 MB; Wan 2.6 each dimension 240–7680 px; Veo 3.1 i2v 720p or larger, 16:9 or 9:16, other ratios cropped.

### Result shape, retention, cost reporting

- Video models return `{"video": File|VideoFile, ...}`, plus `seed` on Wan and Seedance and `actual_prompt` on Wan. `File` has `url`, `content_type`, `file_name`, `file_size` (all but `url` nullable). `VideoFile` (Wan 2.5 and later, Grok, Wan 3) adds `width`, `height`, `fps`, `duration`, `num_frames` (per-model OpenAPI, e.g. https://fal.ai/api/openapi/queue/openapi.json?endpoint_id=wan/v2.6/image-to-video).
- Output media on `v3.fal.media` / `v3b.fal.media` is public by default and "available for at least 7 days by default" (https://fal.ai/docs/model-apis/faq); retention is configurable with `X-Fal-Object-Lifecycle-Preference`, and expired files are permanently deleted (https://fal.ai/docs/model-apis/data-retention). **Download to our own storage right away.** JSON payloads are kept 30 days.
- **Queue and result responses do not include cost** — only `metrics.inference_time`. Actual cost: `GET https://api.fal.ai/v1/models/billing-events?request_id=<id>` (several ids comma-separated) returns records with `cost_subtotal`, `cost_discount`, `cost_total`, `cost_estimate_nano_usd`; the key needs `billing:usage:read`, `auth:keys:read` and `account:users:read` (the `BILLING` or `FULL` preset), and tagged-source events are "delayed". Pre-flight: `GET https://api.fal.ai/v1/models/pricing?endpoint_id=…` returns `{unit_price, unit, currency}`; `POST https://api.fal.ai/v1/models/pricing/estimate` takes `estimate_type: unit_price|historical_api_price`. Sources: https://fal.ai/docs/platform-apis/v1/models/billing-events.md , https://fal.ai/docs/platform-apis/v1/models/pricing.md , https://fal.ai/docs/platform-apis/v1/models/pricing/estimate.md

### Model catalogue — warnings that change adapter code

The full catalogue (endpoint ids, inputs, durations, resolutions, prices; optional unless **req**, string durations quoted) is in the fal catalogue detail file. Keep in view:

- **Kling** has no `resolution` parameter on fal; comparing fal prices with Kling's official table suggests standard = 720p and pro = 1080p **[inferred]**. `generate_audio` defaults to **true** on v2.6 and v3 — send `false` explicitly for the cheaper silent rate. Also listed: `fal-ai/kling-video/o3/*`, `fal-ai/kling-video/v3/4k/*`.
- **Veo 3.1 Fast on fal [ambiguous availability]:** its `llms.txt` pages load, but the ids return no metadata from fal's catalog API and do not appear in the image-to-video/text-to-video listings (Kling, Wan and others do). Check https://fal.ai/models/fal-ai/veo3.1/fast/image-to-video before shipping. **Luma Ray 2 ids are likewise missing from the catalog listing [ambiguous].**
- **Seedance** is mostly token-priced: tokens = (height × width × 24 fps × duration) / 1024; a 5 s clip is 48,600 tokens at 480p (864×480) and 108,000 at 720p **[inferred dimensions; the 1080p result matches fal's own $0.243 example]**. `fal-ai/bytedance/seedance/v1/lite/image-to-video` is **deprecated**: requests re-route to 1.0 Pro Fast and `end_image_url` is ignored. On 2.0, default `duration` is `"auto"` — always send it explicitly — and `generate_audio` defaults true at the same price. Also listed: `bytedance/seedance-2.5/*`, `bytedance/seedance-2.0/us/*`.
- **MiniMax:** Hailuo models other than 02 Standard have no resolution parameter on fal (the page title states it). MiniMax lists Hailuo 2.3 and 02 as **legacy** and H3 as current (https://platform.minimax.io/docs/guides/pricing-paygo.md).
- **Grok Imagine:** fal schemas have no audio flag; **[ambiguous]** whether output includes audio.
- **PixVerse v6** (`fal-ai/pixverse/v6/image-to-video`) is the only model here with an explicit `style` enum including `anime` (also `3d_animation`, `clay`, `comic`, `cyberpunk`); $0.045/s at 720p without audio, $0.060/s with, $0.025/s at 360p.
- **Gemini Omni Flash on fal** (`google/gemini-omni-flash/v1.1/image-to-video`): `image_url`, `end_image_url`, aspect 16:9/9:16, `360p`/`720p`/`1080p`/`4k`, duration 3–10 (default 8); $0.03/s 360p, $0.10/s 720p, $0.15/s 1080p.

## 2. Google Veo via the Gemini API

Docs: https://ai.google.dev/gemini-api/docs/veo (last updated 2026-10-08). Models `veo-3.1-generate-preview`, `veo-3.1-fast-generate-preview` and `veo-3.1-lite-generate-preview` (since Mar 2026) are all Preview — there is **no GA Veo 3.1 id**; `veo-3.0-generate-001` and `veo-3.0-fast-generate-001` are deprecated. Google's video overview now recommends **Gemini Omni Flash** (`gemini-omni-1.1-flash`, GA) as the default video model, with Veo kept for scene extension, last-frame control and legacy pipelines (https://ai.google.dev/gemini-api/docs/video).

**Submit:** `POST https://generativelanguage.googleapis.com/v1beta/models/veo-3.1-fast-generate-preview:predictLongRunning` with header `x-goog-api-key: $GEMINI_API_KEY` and body `{"instances":[{"prompt":"...","image":{"inlineData":{"mimeType":"image/png","data":"<base64>"}},"lastFrame":{...}}],"parameters":{"aspectRatio":"16:9","durationSeconds":"8","resolution":"720p","personGeneration":"allow_adult"}}`. The response is `{"name":"<operation name>"}`.

- Gemini REST uses `inlineData {mimeType, data}`; `bytesBase64Encoded` is the Vertex AI shape and does not appear in these docs.
- `lastFrame` must be used together with `image`. `referenceImages` takes up to 3 `{image, referenceType:"asset"}` (3.1 and 3.1 Fast only). `video` is for extension (3.1 and 3.1 Fast).
- Parameters: `aspectRatio` `"16:9"` (default) / `"9:16"`; `durationSeconds` `"4"`/`"6"`/`"8"`, **must be `"8"`** with 1080p, 4k, reference images or extension; `resolution` `"720p"` (default), `"1080p"` and `"4k"` (8 s only; 4k not on Lite; extension 720p only); `personGeneration` t2v/extension `"allow_all"` only, i2v/interpolation/reference `"allow_adult"` only, and in the EU, UK, CH and MENA only `allow_adult`; `seed` available ("slightly improves" determinism); `numberOfVideos` 1 only; `generateAudio` is **not** a Gemini API parameter — audio is "Always on" for every Veo 3.x model (the fal wrapper does expose `generate_audio`); `negativePrompt` **[ambiguous]** — not in the current parameter table, don't rely on it. Output is 24 fps; the text prompt is limited to 1,024 tokens.
- **Poll and download:** `GET https://generativelanguage.googleapis.com/v1beta/{operation name}` with the `x-goog-api-key` header until `done: true`; the URI is at `response.generateVideoResponse.generatedSamples[0].video.uri`; download with `curl -L -H "x-goog-api-key: …" <uri>` — **the key is required and redirects must be followed**.
- **Limits and policy:** latency 11 s minimum, up to 6 min at peak; **generated videos are stored for 2 days, then deleted**; every video carries a SynthID watermark; safety filters and memorization checks run on every generation and requests can be blocked for audio issues; videos blocked by safety filters or audio problems are not charged.
- **Price** (https://ai.google.dev/gemini-api/docs/pricing; paid tier only, no free tier; per second of output, audio included): Veo 3.1 Standard $0.40 (720p/1080p), $0.60 (4k); **Veo 3.1 Fast $0.10 (720p), $0.12 (1080p), $0.30 (4k)**; Veo 3.1 Lite $0.05 (720p), $0.08 (1080p), no 4k. So a 4 s Fast 720p clip is $0.40 and 6 s is $0.60 — Fast direct equals fal's silent rate and undercuts fal's audio rate ($0.15/s).

**Gemini Omni Flash** (`gemini-omni-1.1-flash`, https://ai.google.dev/gemini-api/docs/omni) uses the Interactions API, not the Veo shape: `POST https://generativelanguage.googleapis.com/v1beta/interactions` with `{"model":"gemini-omni-1.1-flash","input":...,"response_format":{"aspect_ratio":"16:9"|"9:16","resolution":"360p|720p|1080p|4k"}}`. Video returns as base64 in `steps[].content[]{type:"video"}`; use `delivery="uri"` for files over 4 MB; it can run synchronously (`background=false`). Supports first/last frame interpolation; negative prompts are not supported. Price about $0.10/s at 720p (output tokens $17.50 per 1M, 5,792 tokens per second of video).

## 3. Official provider APIs

Full endpoint/auth/async/image/duration/price/docs table is in the official-providers detail file. In brief:

- **Kling official:** new `POST https://api-singapore.klingai.com/image-to-video/kling-3.0` (Bearer API key; contents/settings/options body, `callback_url` supported, results cleared after 30 days); legacy `model_name` endpoints use an HS256 JWT from the AK/SK pair. 3.0 is 3–15 s; per-second prices match fal's Kling rates.
- **Runway** gen4_turbo: `POST https://api.dev.runwayml.com/v1/image_to_video`, Bearer secret plus required `X-Runway-Version: 2024-11-06`; poll `GET /v1/tasks/{id}`; output URLs expire in 24–48 h; moderation `FAILED` **is still billed**; $0.05/s (gen4.5 $0.12/s; Runway also resells veo3.1_fast, kling3, seedance2).
- **Luma:** `POST https://api.lumalabs.ai/dream-machine/v1/generations` (Bearer); own CDN URL only, no base64; start/end frames; no official page lists Ray 2 rates **[ambiguous]** (Ray 3.2: $0.15/$0.30/$1.20 per 5 s at 540p/720p/1080p).
- **MiniMax:** `POST https://api.minimax.io/v1/video_generation`; poll, then `GET /v1/files/retrieve` gives a `download_url` **valid for 1 h**; first+last frame is a separate fl2v endpoint; newer v2 endpoint serves H3/H3-Max.
- **ByteDance Seedance via BytePlus ModelArk:** `POST https://ark.ap-southeast.bytepluses.com/api/v3/contents/generations/tasks` (Bearer ARK key); task record kept 7 days; official per-token rates could not be read (JS-rendered page) **[ambiguous]** — use fal's token prices as a proxy.
- **OpenAI Sora is gone:** the Videos API and `sora-2`/`sora-2-pro`/dated snapshots were announced for removal on 2026-03-24 and **removed on 2026-09-24**, with no replacement listed (https://developers.openai.com/api/docs/deprecations).

## 4. Comparison and "best for" caveat

The cheapest-5-second-clip table (list prices, audio off where optional, only the image fee where one applies, nearest duration bracketed where 5 s is unavailable) is in the comparison detail file. Headlines: fal Seedance 1.0 Pro Fast is cheapest at 720p (≈$0.11) and 480p (≈$0.05); Grok Imagine v1.5 Lite is $0.16 for 5 s 720p; Seedance 2.0 is by far the most expensive tier (≈$1.52 for 5 s 720p).

Treat "best for" as weak evidence, not fact: no source did a head-to-head anime test. Seedance 2.0 leads Artificial Analysis blind i2v votes, Kling 3.0 leads one video arena, and Veo 3.1 is the most polished at audio — rankings of general, mostly realistic quality. PixVerse is the only model a review singles out for anime/stylised work and the only one with an explicit `anime` style parameter; Kling is described as strong at stylisation. Use this as a starting point for an A/B test with our own manga panels.

## Detail Files

Open each with `muse.read` when its topic comes up.

- `~/workspace/custom-skills/jendral/openmanga-video-providers-detail-fal-catalogue.md` — full fal model catalogue: endpoint ids, key inputs, durations, resolutions/aspect ratios and prices for Wan, Kling, Veo 3.1 Fast, Seedance, MiniMax Hailuo/H3, Grok, Luma Ray, Pika, PixVerse and Gemini Omni Flash. Open when choosing or configuring a specific fal endpoint.
- `~/workspace/custom-skills/jendral/openmanga-video-providers-detail-comparison.md` — cheapest 5-second clip comparison across providers/models, with aspect ratios, first+last frame, native audio and the "best for" notes and sources. Open when comparing cost or capabilities.
- `~/workspace/custom-skills/jendral/openmanga-video-providers-detail-official-providers.md` — direct Kling, Runway, Luma, MiniMax and BytePlus Seedance APIs (endpoint style, async model, image input, durations, price, docs) and the Sora removal. Open when implementing a direct provider adapter.
- `~/workspace/custom-skills/jendral/openmanga-video-providers-detail-fal-api.md` — fal queue headers table, webhooks (body, retries, timeouts, ED25519 signature/JWKS) and the full error-type tables. Open when implementing webhooks, signature checks, queue headers or exact error handling.
