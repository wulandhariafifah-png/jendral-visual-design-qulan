# OpenManga extending — provider and prompt detail

Detail for §1–§2 of `upstream/pr0h0__OpenManga/docs/EXTENDING.md`. Open when adding a
text/image/TTS provider or a prompt template; the main document holds the checklists.

## Provider ownership and invariants

There are no server-held provider keys. A provider is reachable only through a credential
a user saved, so "adding a provider" means teaching the catalog about it, writing the wire
adapter, and wiring the credential resolver to build it.

| Concern | Owner |
| --- | --- |
| Which providers exist, base URL, suggested models, capabilities | `packages/domain/src/providers.ts` (browser-safe; drives the API enum and the web picker) |
| Text / image / voice wire format | `packages/ai-text` (`TextAIProvider`), `packages/ai-image` (`ImageAIProvider`), `packages/audio` (`TTSProvider`) |
| Key validation + verification | `packages/services/src/credentials.ts` (`CredentialService`) |
| Build the provider for a run | `packages/services/src/providers.ts` (`ProviderResolver`) |
| Pricing | `packages/domain/src/cost.ts` + `provider_rate_snapshots` (seeded, then admin-editable) |

Invariant 1 is the hard line: **only `packages/ai-text`, `packages/ai-image` and
`packages/audio` may contain request or response shapes** (video formats likewise live
only in `packages/ai-video`). If the API, worker or web needs to know a provider's
endpoint path, header name or JSON keys, the adapter is in the wrong place.

## Catalog capability is derived from the model lists

A `PROVIDER_CATALOG` entry carries `label`, `baseUrl` (the default a credential inherits
when the user gives none), `keyUrl`, and the suggested model lists (`textModels`,
`imageModels`, `ttsModels`, and `videoModels` for video providers).
`providerSupports(kind, cap)` derives capability from *whether the matching model list is
non-empty* — a text-only provider must leave `imageModels` and `ttsModels` as `[]`, and
an image-only provider with a populated `textModels` list will be offered for text runs
and then fail. `openai_compatible` is the exception: it claims text, image and TTS
(never video) because the call itself is the only way to find out.

That one edit is the entire API and web surface: `apps/api/src/routes/ai.ts` builds its
Zod enum from the catalog (`const KINDS = PROVIDER_CATALOG.map((p) => p.kind)`), so
`POST /api/ai/credentials` accepts the new kind immediately, and
`apps/web/src/features/ai/AiPicker.tsx` renders the "add a key" `<select>` from
`PROVIDER_CATALOG` and the model datalist from `providerCatalog(cred.kind)`. Nothing to
add in the web app.

## Adapter shapes to copy

Interfaces: `TextAIProvider` (`generateText`, `generateStructured`,
`packages/ai-text/src/index.ts`), `ImageAIProvider` (`sizeFor`, `generate`, `edit`,
`packages/ai-image/src/index.ts`), `TTSProvider` (`health`, `voices`, `synthesize`,
`packages/audio/src/index.ts`). Follow the nearest existing shape:

- **OpenAI-compatible chat** — reuse `OpenAIChatTextProvider`
  (`packages/ai-text/src/meta.ts`) by passing a kind and label; no new class.
  `google`, `openrouter`, `openai` and `openai_compatible` all do this.
- **A genuinely different text protocol** — `AnthropicTextProvider`
  (`packages/ai-text/src/anthropic.ts`): hoists system messages into a top-level
  `system` field, assembles streamed deltas into the same `TextResult`.
- **An OpenAI-shaped image API** — extend `JsonImageProvider`
  (`packages/ai-image/src/compat.ts`), which supplies the retrying,
  concurrency-limited POST. `MetaImageProvider` and `OpenRouterImageProvider` do.
- **A non-OpenAI image API** — `GeminiImageProvider`
  (`packages/ai-image/src/gemini.ts`) is standalone.
- **Cloud voice** — extend `CloudTTS` (`packages/audio/src/cloud.ts`), implement
  `request()`, return raw PCM and let `pcmToWav` wrap it. Every voice provider must
  hand back **24 kHz mono WAV** so segments concatenate with Kokoro output; that is
  what `SynthesizeResult.wav` means.

Three things every adapter must get right:

- **Errors become `ProviderError`** (`packages/domain/src/provider.ts`) with a
  `ProviderErrorCode`; the code decides whether the queue retries. `RETRYABLE` covers
  `timeout`, `rate_limited`, `server_error`, `network`, `invalid_response`, `offline`,
  `model_loading`. Use `classifyHttpStatus` and `classifyFetchError` rather than
  inventing a mapping, and map a safety refusal to `content_policy` (non-retryable at
  the provider level; the job runner then widens it — see the exports/jobs detail).
- **Report usage honestly.** `TextCallRecord` and `ImageUsage` feed
  `UsageService.record`. Split cached input tokens out of the total —
  `estimateCostUsd` treats `cachedInputTokens` as a subset of `textInputTokens`.
- **Wrap calls in `ConcurrencyLimiter` and `withRetry`** from
  `@openmanga/domain/browser`, as every existing adapter does. The limiter instance is
  shared per key+model by the resolver's cache, which is how one user's rate-limit
  cooldown is honoured across their concurrent jobs.

## Resolver, batch, credential verification

`byokText` / `byokImage` / `byokTts` in `packages/services/src/providers.ts` (and their
batch twins) are the only places that construct a provider. Base URL resolution is fixed:

```ts
const base = cred.baseUrl ?? providerCatalog(kind)?.baseUrl ?? "";
```

The `default:` arm throws a non-retryable `invalid_request` ("… does not generate
images"), so a kind forgotten here fails clearly instead of silently.

Provider batch APIs are optional. Half-price batch runs go through `byokTextBatch` /
`byokImageBatch`, which build a `TextBatchProvider` (`packages/ai-text/src/batch.ts`)
or `ImageBatchProvider` (`packages/ai-image/src/batch.ts`); only `openai` and `google`
have one. Their `default:` returns `null` ("no batch API"). Which providers the API
lets a run batch at all is `BATCH_CAPABLE_PROVIDERS` in `packages/domain/src/cost.ts`
(any other provider is refused with 400); add the kind there too.

`CredentialService.create` verifies a key by listing models *before* storing it, so a
provider whose `fetchModels` branch is missing in
`packages/services/src/credentials.ts` falls into the final `else`
(`GET {base}/models` with `authorization: Bearer …`) and rejects valid keys with
"model list failed". Existing branches: `elevenlabs` (`xi-api-key`), `anthropic`
(`?limit=1000` + `anthropic-version`), `google` (`x-goog-api-key`, `models` array with
`supportedGenerationMethods`), and the OpenAI-shaped default. `listModels` then merges
the result with the catalog's suggestions and splits them by capability using the
`isImage`/`isTts` id heuristics — add your model naming to those regexes if ids like
`…-image-…` do not appear in them.

**If your provider takes a user-supplied base URL**, it must go through
`assertPublicHttpsUrl`: HTTPS, no embedded credentials, and the host is resolved to
reject private, loopback, link-local, CGNAT and unique-local addresses. These URLs are
fetched from inside the compose network; skipping it turns a credential form into an
SSRF hole against Postgres and Redis. Today only `openai_compatible` accepts a base
URL (`create()` sets `baseUrl` to `null` for every other kind).

## Pricing: seeding is accounting, not function

`DEFAULT_RATE_SNAPSHOTS` in `packages/domain/src/cost.ts`, one entry per priced model.
Token rates are **USD per 1M tokens**; `imageUnitRate` is **USD per generated image**.
`BATCH_RATE_SNAPSHOTS` derives half-price batch rates from these entries for
`BATCH_CAPABLE_PROVIDERS`; both are seeded.

With no rate snapshot nothing breaks and nothing is charged: `UsageService.record`
calls `rateFor(provider, model)`, `selectRate` returns `null`, `estimateCostUsd`
returns `0`, and the `ai_usage` row is written with real token counts,
`rate_snapshot_id: null` and `estimated_cost_usd: 0.00000000`. The run works, the
dashboard under-reports, and the project budget cap never trips for that model.

Seeding is one-way and per (provider, model): `bootstrapReferenceData` **skips** any
pair that already exists, so editing a seeded number in code does not update a deployed
database. Correct a price by adding a *new* snapshot with a later `effectiveFrom` —
through `POST /api/admin/rates` (`apps/api/src/routes/admin.ts`) or a new seed entry on
a fresh install. `selectRate` picks the latest snapshot effective at the call's
timestamp, so history stays intact.

## Flat-per-image providers

A token-billed image provider bills input pixels; a flat-rate one charges per image
and input size is free. The difference shows up in cost *and* in what is sent:

| | Token-billed (OpenAI, Gemini) | Flat-per-image (Meta) |
| --- | --- | --- |
| Rate fields | `imageInputRate` / `imageOutputRate` | `imageUnitRate`, token rates `0` |
| Usage field | `imageInputTokens` / `imageOutputTokens` | `images` |
| Reference derivative box | `REFERENCE_MAX_WIDTH` × `REFERENCE_MAX_HEIGHT` (192×288) | `FLAT_RATE_REFERENCE_MAX_WIDTH` × `…HEIGHT` (768×1152) |

Add the provider string to `FLAT_RATE_IMAGE_PROVIDERS` in
`packages/services/src/assets.ts`, which `AssetService.referenceParams` consults to
pick the box. Invariant 2 holds either way: the canonical reference is never modified,
requests carry small cached derivatives, and **edit targets and masks are always sent
at full resolution** regardless of billing model.

## Provider mocks and tests

Two mock levels behave differently:

- **In-process fakes** (`AI_MOCK_MODE=true`, and every unit/integration test):
  `FakeTextAIProvider`, `FakeImageAIProvider`, `FakeTTSProvider`.
  `ProviderResolver.resolve` short-circuits to these *before* building anything real,
  so a new provider needs no fake — mock mode still stores the key unverified and runs
  the fakes.
- **`apps/mock-ai`**: an HTTP service speaking the OpenAI/DeepSeek wire format, for
  exercising real adapter code. It serves `/chat/completions`,
  `/v1/chat/completions`, `/v1/images/generations` and `/v1/images/edits`, plus
  `/__mock/scenario` and `/__mock/reset`. Extend it only if your adapter's shape
  differs enough to be worth testing over HTTP.

Failure scenarios are shared: put `[[mock:429]]` (or `500`, `timeout`, `auth`,
`quota`, `policy`, `invalid-json`, `schema-invalid`, `repairable`, `bad-image`,
`slow`, …) in any prompt or story. `scenarioFromText` in `packages/testing` parses it;
both the fakes and `mock-ai` honour it. See
`upstream/pr0h0__OpenManga/docs/TESTING.md`.

Adapter tests mount a `fetch` stub and assert the request body, the usage mapping and
the error codes — `packages/ai-text/src/ai-text.test.ts` (DeepSeek, Meta, Anthropic),
`packages/ai-image/src/ai-image.test.ts`, `packages/audio/src/audio.test.ts`. At
minimum cover: the request shape, one retryable status, one non-retryable status, and
the usage numbers.

## Prompt templates: definition and versioning

All prompt text lives in `packages/prompts`; no prompt strings anywhere else.
`upstream/pr0h0__OpenManga/docs/PROMPT_SYSTEM.md` describes the compiled sections. Text templates:
`packages/prompts/src/templates.ts` (helpers in `text-templates.ts`; expert chat
templates in `experts.ts`). Image templates: `packages/prompts/src/image-templates.ts`.

Text templates go through `defineTextTemplate`, must start their system message with
`templateHeader(name, version)`, must end with `schemaInstructions(SchemaName, Schema)`,
must include `DATA_RULE`, and must wrap every piece of user content in
`untrusted(tag, content)`:

```ts
export const storyAnalysisV2 = defineTextTemplate<Parameters<typeof storyAnalysisV1.build>[0]>({
  name: "story-analysis",
  version: 2,
  description: "…",
  system: [templateHeader("story-analysis", 2), …, DATA_RULE, schemaInstructions("StoryAnalysis", StoryAnalysis)]
    .join("\n\n"),
  build(i) { … },
});
```

Invariant 9 is enforced by `untrusted()`, which neutralises attempts to close the
delimiter tag. Interpolating story text into the system message instead is a
prompt-injection hole, and `DATA_RULE` is the only thing telling the model which tags
are data. Image templates are plain objects of type `ImageTemplate<I>` with a
`compile(input): string`.

**Bump the version — do not edit a released body.** Every job row stores
`template_name`, `template_version` and the final `compiled_prompt`, so old generations
stay traceable. `bootstrapReferenceData` inserts a `prompt_versions` row per (template,
version) and, if it finds the same version with a different `sha256`, **logs
`"prompt template body changed without a version bump"` and overwrites the stored
body** — exactly the traceability loss the version exists to prevent.

The two families bump differently, which is easy to get wrong:

| | Text | Image |
| --- | --- | --- |
| How to bump | Add a **new export** (`chapterPlanningV7`) and append it to `TEXT_TEMPLATES`, leaving old exports registered | Increment `version` **in place** on the existing export and edit its body |
| Old versions in code | Kept and still registered (`narration` has v1–v6 live) | Not kept — only the current body exists |

So `characterReferenceV1` is at `version: 5` and `panelGenerationV1` at `version: 15`:
the `V1` in those export names is historical and means nothing. Old image
`prompt_versions` rows survive in the database, but the previous body is not
recoverable from the repo.

## Pointing the caller at the new version

The registry holds every version; the *live* one is whichever the caller imports.
Nothing selects it automatically. Update both sides or the job will record the wrong
template:

- `apps/worker/src/handlers/text.ts` builds the messages (`storyAnalysisV3.build(…)`,
  the one-call plan `shotPlanningV4` / `stripPlanningV3` / `chapterPlanningV7` by
  format, the scene-by-scene passes `chapterOutlineV3` + `scenePagesV3` and their
  strip/shot twins, `panelPromptsV5`, `narrationV6`).
- The API route that *creates* the job stamps `templateName` / `templateVersion` on
  the row — `apps/api/src/routes/stories.ts`, `chapters.ts`, `pages.ts`, `audio.ts`
  (narration text), `vision.ts`, `generations.ts` (the YouTube package text).
  Forgetting this makes the row claim a version that never ran.

Mock providers need no change for a version bump. `mockTextCompletion` in
`packages/testing/src/mock-text.ts` reads the template name out of the header, strips
the `-vN` suffix, and routes by name:

```ts
// Route by template name so version bumps don't need mock changes (versions with a different contract below).
const name = tpl.replace(/-v\d+$/, "");
```

Add a `byName` entry only when introducing a new template *name*, and a dedicated
`case` only when a new version changes the output contract (which is why
`narration-v1` is routed separately from v2+).

## Output validation and manual mode

The contract belongs in `packages/schemas` (`story.ts`, `planning.ts`, `editor.ts`,
`interchange.ts`, `vision.ts`), exported as both a schema and an inferred type:

```ts
export const ChapterPlan = z.object({ … });
export type ChapterPlan = z.infer<typeof ChapterPlan>;
```

`schemaInstructions` serialises the same schema into the prompt via `z.toJSONSchema`,
so the model is told exactly what is validated. The pipeline is `runStructured` in
`packages/ai-text/src/index.ts`: **extract → validate → one repair → fail clearly**.
`extractJson` tolerates prose, code fences, trailing commas and a truncated response;
validation failure triggers exactly one repair call built by `jsonRepairV1`; a second
failure throws `StructuredOutputError` carrying the call records so the tokens are
still billed. Invariant 6: do not add a second repair, and do not add a fallback that
accepts unvalidated output. Handlers get this by calling the shared `structured()`
helper in `apps/worker/src/handlers/text.ts`, which also stores the compiled prompt on
the job.

**If the answer can be pasted by hand (manual mode)**, register the schema in
`ANSWER_SCHEMAS` and give every field a line in `ANSWER_FIELD_DOCS`
(`packages/schemas/src/answer-docs.ts`), plus `ANSWER_ASKED_BY` in
`answer-reference.ts`. That is what a parked job's answer format (in the app and MCP
`get_manual_prompt`), MCP `get_answer_schema` and
`upstream/pr0h0__OpenManga/docs/ANSWER_FORMATS.md` show.
Regenerate that doc with `bun scripts/answer-formats.ts`; `answer-docs.test.ts` fails
while a field is undocumented or the committed doc is stale.

`packages/prompts/src/prompts.test.ts` asserts that `name@version` pairs are unique
across `allTemplateRecords()`, that story content stays inside its delimiters, and that
old versions remain registered (`narration` v1–v6). A new template name or version
should get the same treatment.
