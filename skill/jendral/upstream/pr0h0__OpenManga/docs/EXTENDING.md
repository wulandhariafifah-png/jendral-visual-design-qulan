# Extending OpenManga

Recipes for the eight things contributors usually add; each traces an existing
example to copy. Read [AGENTS.md](../AGENTS.md) first — its invariants are what these
keep. Grep symbols if files moved; no line numbers promised.

Two conventions before you start:

- **Kind/name unions are plain TypeScript, and most lists that consume them are not
  exhaustive.** A `switch` without a `default` is compiler-checked; a
  `Record<string, …>` lookup with `?? []` or `!` is not. Each recipe says which steps
  the compiler catches and which fail silently at runtime.
- **`kind` columns are `text`, not Postgres enums.** A new generation or export kind
  needs no migration.

Checklists below are the whole recipe; reasoning and edge cases are in the detail
files at the end — open the matching one before starting.

## 1. Add a text, image or TTS provider

No server-held provider keys: a provider is reachable only through a credential a user
saved, so adding one means catalog + wire adapter + credential resolver. Only
`packages/ai-text`, `packages/ai-image` and `packages/audio` may contain request or
response shapes (invariant 1; video formats likewise live only in
`packages/ai-video`).

1. `packages/domain/src/providers.ts` — add the `ProviderKind` and a
   `PROVIDER_CATALOG` entry (`label`, `baseUrl`, `keyUrl`, suggested model lists).
   Capability is derived from whether the matching model list is non-empty, so leave
   the lists you do not serve as `[]`; `openai_compatible` claims text/image/TTS
   (never video) because the call is the only way to find out. This edit is the whole
   API and web surface — the credentials route's Zod enum and the web picker both read
   the catalog. Nothing to add in the web app.
2. Write the adapter in the owning package, implementing only the interface. Copy
   the nearest shape (`OpenAIChatTextProvider`, `JsonImageProvider`, `CloudTTS`;
   voice returns 24 kHz mono WAV). Errors become `ProviderError` (code decides retry);
   report usage honestly (cached input is a subset of input); wrap calls in
   `ConcurrencyLimiter` and `withRetry`.
3. `packages/services/src/providers.ts` — add a `case` to `byokText`, `byokImage` or
   `byokTts`, the only places that construct a provider. A forgotten kind hits the
   `default:` and fails clearly. For a half-price batch API, also wire
   `byokTextBatch`/`byokImageBatch` (only `openai` and `google` have one) and add the
   kind to `BATCH_CAPABLE_PROVIDERS` in `packages/domain/src/cost.ts`, or batch
   requests are refused with 400.
4. `packages/services/src/credentials.ts` — teach `fetchModels` to list models. Keys
   are verified by listing models before storage, so a missing branch falls into the
   OpenAI-shaped default and rejects valid keys. Add your model-id naming to the
   `isImage`/`isTts` heuristics if needed. A user-supplied base URL must go through
   `assertPublicHttpsUrl` — skipping it is an SSRF hole into the compose network.
   Today only `openai_compatible` accepts one.
5. `packages/domain/src/cost.ts` — a `DEFAULT_RATE_SNAPSHOTS` entry per priced model
   (USD/1M tokens; `imageUnitRate` USD/image). No snapshot breaks nothing (usage at
   $0, budget cap never trips): seeding is accounting, not function. It skips
   existing pairs; correct a deployed price with a new later-`effectiveFrom`
   snapshot, never by editing the seed.
6. Flat-per-image providers also add their string to `FLAT_RATE_IMAGE_PROVIDERS` in
   `packages/services/src/assets.ts`, which picks the larger reference-derivative
   box. Edit targets and masks are always sent at full resolution either way.
7. No new fake needed: mock mode short-circuits to the in-process fakes before
   building anything real. Extend `apps/mock-ai` only if the wire shape differs
   enough to be worth testing over HTTP. Failure scenarios are shared via
   `[[mock:429]]`-style markers in any prompt or story.
8. Adapter tests stub `fetch` and assert request shape, one retryable and one
   non-retryable status, and the usage numbers.

## 2. Add or change a prompt

All prompt text lives in `packages/prompts`, nowhere else
([PROMPT_SYSTEM.md](PROMPT_SYSTEM.md) covers the compiled sections).

1. Pick the file: text in `templates.ts` (helpers `text-templates.ts`, expert chat in
   `experts.ts`), image in `image-templates.ts`.
2. Text templates use `defineTextTemplate`: system starts with
   `templateHeader(name, version)`, ends with `schemaInstructions(SchemaName, Schema)`,
   includes `DATA_RULE`, and wraps every piece of user content in
   `untrusted(tag, content)` (invariant 9 — story text interpolated into the system
   message is a prompt-injection hole). Image templates are plain `ImageTemplate<I>`
   objects with `compile(input)`.
3. **Bump the version; never edit a released body** (bootstrap overwrites a
   same-version body whose hash changed, destroying traceability). Text adds a new
   export to `TEXT_TEMPLATES`, old versions kept (`narration` v1–v6 live); image
   increments `version` in place, old body not kept (`characterReferenceV1` v5,
   `panelGenerationV1` v15 — `V1` is historical).
4. Point the caller at the new version on **both** sides: the worker handler that
   builds the messages (`apps/worker/src/handlers/text.ts`) and the API route that
   stamps `templateName`/`templateVersion` on the job row. Nothing selects the live
   version automatically; updating one side makes the row claim a version that never
   ran.
5. Mocks need no change for a version bump — they route by template name with the
   `-vN` suffix stripped. Add a mock entry only for a new template name, or a
   dedicated case when a version changes the output contract.
6. Validate output with a Zod schema in `packages/schemas`, exported as schema plus
   inferred type; the same schema is serialised into the prompt. The pipeline is
   extract → validate → **one** repair → fail clearly (invariant 6: no second
   repair, no unvalidated fallback), via the shared `structured()` helper. If the
   answer can be pasted by hand, also register it in `ANSWER_SCHEMAS`,
   `ANSWER_FIELD_DOCS` and `ANSWER_ASKED_BY`, then regenerate
   [ANSWER_FORMATS](ANSWER_FORMATS.md) with `bun scripts/answer-formats.ts`.
7. Tests assert unique `name@version` pairs, story content inside its delimiters, and
   old versions still registered.

## 3. Add an export kind

Exports are deterministic compositions — no AI (invariant 7). Six places name a kind;
the compiler checks two.

1. `ExportKind` in `packages/db/src/schema/jobs.ts` (no migration; re-exported from
   `@openmanga/db/types`).
2. A `case` in `buildExport`'s switch (`apps/worker/src/handlers/export.ts`) —
   compiler-enforced (no `default:`). Return `OutFile[]`: small as `{ data }`, large
   streamed to `{ path }` in the temp dir. Call `progress(p)` as you go — it is the
   cancellation checkpoint; never calling it means uncancellable mid-run.
3. `EXPORT_AREAS` in `packages/services/src/readiness.ts` — compiler-enforced. Areas
   are only `art` and `narration`; too few ships blank panels or silent narration
   while reporting success. Use `[]` only when the kind depends on nothing.
4. The `kind` enum in `ExportOptions` (`apps/api/src/routes/exports.ts`) — **not**
   type-linked to `ExportKind`; forget it and every POST is 400. Keep the worker's
   local `Opts` type in step with any new option bucket, or it is silently
   `undefined` there. A chapter-scoped kind must join the hardcoded
   chapter-required list, or it is accepted and then fails in the worker. Add the
   kind to MCP `create_export`'s description and regenerate
   [MCP_TOOLS](MCP_TOOLS.md). The route returns `202 { job }`, never a file.
5. A `KINDS` entry in `apps/web/src/features/exports/ExportsPage.tsx`, plus its
   client-side duplicates there (`AREAS`, `USES_LANGUAGE`, `isVideo()`). A missing
   `KINDS` entry is a runtime crash via a non-null assertion; a missing `AREAS`
   entry promises "nothing missing" right before a 409.
6. Recommended, unchecked: add the kind to the integration loop in
   `tests/integration/flow.test.ts` and to `scripts/smoke.ts`, or it is untested.
7. A kind that runs for many minutes goes in `RENDER_EXPORT_KINDS`
   (`packages/queue/src/names.ts`) so it takes the `render` queue and cannot hold up
   quick exports.

## 4. Add a queued job type

Long AI work goes through the queue, and a job row is always written with its outbox
row in one transaction (invariant 8). Three families: generation (one shared runner),
audio, and export (§3). `JobService` never touches Redis; producers create the job in
a transaction, then `kick()` the dispatcher, then return 202. Never
`queue.enqueue` from a route — a crash either side of commit strands the job or runs
one whose row does not exist.

A new generation kind (the common case):

1. Add the value to `GenerationKind` in `packages/db/src/schema/jobs.ts` (no
   migration).
2. Add it to `QUEUE_FOR_KIND` in `packages/services/src/jobs.ts` — a `Record`, so
   the compiler catches a missing entry. The queue is stored on the row; cancel,
   pause and reconciliation read it from there.
3. Write the handler in `apps/worker/src/handlers/*.ts`, returning the object stored
   as the job result. Resolve the provider via `deps.resolver.forJob(...)` so retries
   reuse the stored key and model; use the shared `structured()` helper for text;
   poll `isCancelRequested` between expensive steps (cancelled output is never
   activated); throw `InputError` for a vanished reference (no retry); publish a
   domain event for anything the SPA shows.
4. Register it in `GENERATION_HANDLERS` (`apps/worker/src/processors.ts`,
   compiler-checked; `expert_extract` is dispatched separately). A batchable text
   kind also goes in `TEXT_HANDLERS`. No change to `apps/worker/src/main.ts` — the
   generation queues share one processor — and no new SSE type: status rides
   `job.updated`.
5. Add the producer route (transaction + kick + 202) with a priority from `PRIORITY`
   in `packages/domain/src/permissions.ts`.

Retry classification lives in the runner: `content_policy`/`invalid_json`/
`invalid_response` retry anyway unless the refusal names its safety categories;
exhausted failures auto-pause the batch on `auth`/`quota`. A new `ProviderErrorCode`
needs a `USER_MESSAGES` entry (compiler-checked). A new SSE event type needs a
matching `case` in `invalidateFor` (`apps/web/src/api/hooks.ts`), or the SPA
invalidates nothing.

Adding a whole queue is rarer: name in `QUEUES` (`packages/queue/src/names.ts`),
processor, `start` map entry in `apps/worker/src/main.ts` with concurrency in
`packages/config`, test harness, an outbox-writing creator, and
`JobService.reconcileQueue` — it only walks the three known job tables, so a fourth
would not be recovered after a Redis flush.

A production-run step is not a queue: the API advances runs every 10 s and each step
calls existing REST routes in-process as the run's user (access/preflight/budget
apply; a step never creates jobs). Add the key to `STEPS`/`STEP_LABELS`
(compiler-checked), wire any on/off option through `initialSteps`, `RunOptions`,
`StartRun`, the `productionRuns` options column and web checkboxes, and add its
starter to `START` — looked up with `!`, so a missing starter fails only at runtime.
Starters skip what exists (a re-run must not spend again); only `analyze` fails the
run on partial failure; a `review_` step waits for continue and is dropped unless
`reviewGates` is on; `budget_exceeded` pauses rather than fails; the guard assumes a
single API process.

## 5. Add a layout template, a style preset or a production preset

All single-file. Layout templates and production presets live only in code; style
presets are seeded into the database and read back from it.

- **Layout** — append to `LAYOUT_TEMPLATES` (`packages/domain/src/layout.ts`, 13
  today): 0..1 frames, LTR order, ≤`MAX_PANELS_PER_PAGE` (5), non-overlapping after
  gutters; `vertical: true` for a scroll strip. Nothing else derives manually —
  `/api/meta`, pickers and the planning prompt read the list. A plan naming a
  nonexistent template silently gets the default; a user naming one gets 400.
- **Style** — append to `BUILTIN_STYLE_PRESETS` (`packages/domain/src/styles.ts`, 11
  today), reusing `common` exclusions. Re-run bootstrap: presets upsert on `key`, so
  code edits update the deployed row (unlike rates). Project `colorMode` wins over
  preset colour wording, but only for wording matching `MONOCHROME_WORDING`; novel
  monochrome vocabulary leaks into colour projects unless regex+tests extend.
- **Production preset** — append to `PRODUCTION_PRESETS`
  (`packages/domain/src/presets.ts`, ten today). API applies only `settings` (merged
  over defaults, format page size wins, `ProjectSettings`-validated; unknown key
  400). A new setting goes in both `ProductionPreset.settings` and
  `ProjectSettings`. No bootstrap, no other wiring.

## 6. Add a database migration

1. Edit the Drizzle schema in `packages/db/src/schema/` (all re-exported from
   `index.ts`).
2. Generate: `cd packages/db && bunx drizzle-kit generate --name <name>` (or
   `bun db:generate` from the root).
3. Commit the generated SQL, snapshot and journal. Never hand-edit generated SQL and
   never edit a released migration — add a new one. Anything drizzle-kit cannot
   express goes into the generated file before it ships, with the snapshot checked.
4. Apply with `bun db:migrate` locally (SQL only). In compose the `migrate` service
   also runs `bootstrapReferenceData`, rotates credential encryption and creates the
   asset root; `api`, `worker` and `mock-ai` wait for it to complete.
5. Browser-safe row types live in `@openmanga/db/types` (types-only, `Date` mapped
   to `string`). A new table the SPA renders needs a `…Row` alias; a new column
   needs nothing. Importing `@openmanga/db` from the web app pulls in the Postgres
   driver and breaks the build.
6. Integration tests run the real migrations on a throwaway database, so a broken
   migration fails there.

## 7. Add an API route

1. Pick or create a router in `apps/api/src/routes/` and mount it in
   `mountApiRoutes` (`apps/api/src/app.ts`), shared by public `/api`, the MCP
   private router and the production runner — an agent or run executes exactly the
   browser's handler; a router agents must never reach mounts outside it. `/api`
   already has session, CSRF, rate limiting and `requireUser` (except `/auth/*`,
   `/meta`, `/docs*`, `/public/*`).
2. Declare the Zod schema as a module const and register the endpoint with `doc()`
   using the **same** schema you validate with, so the OpenAPI contract cannot
   drift. Forgetting `doc()` only omits the endpoint from `/api/docs`.
3. Handler order: access → parse → work → respond, using `body`/`query`/`uuidParam`
   from `apps/api/src/lib/http.ts`. A malformed UUID is a 404, not a 400, so a scan
   cannot distinguish "bad id" from "not yours"; a `ZodError` renders centrally as
   422. Large uploads take a raw body piped to disk, not multipart, and
   `Bun.serve`'s `maxRequestBodySize` must cover the largest body accepted.
4. Authorize with `projectAccess`/`entityAccess`, never ad hoc. Non-members get 404,
   not 403; soft-deleted projects are read-only. AI routes also call `assertBudget`
   (402, bypassable with `x-allow-over-budget: 1`) and resolve the provider choice,
   which raises 422 `credentials_required` when no usable key is named.
5. CSRF covers all of `/api` with no exemptions, login included; a new client must
   echo the `om_csrf` cookie in the `x-csrf-token` header.
6. Throw, do not format errors: `ApiError` and its shorthands render centrally as
   `{ error: { code, message, details?, requestId } }`. Never catch just to reshape,
   and never put provider or stack detail in a response. Audit the mutations that
   matter with `recordAudit`.
7. Test in `tests/integration/` in-process (`startHarness`, mock AI, Redis DB 5);
   `TestClient` takes an expected status, `waitFor` waits for queued work.

## 8. Add an MCP tool

Tools are thin: validate, classify, invoke an existing REST route in-process, so
access checks, budgets, lifecycles and audit are the route's own. Add the route first
(§7). [MCP](MCP.md) describes the agent's side.

1. Define it with `defineMcpTool` in the area file under `apps/api/src/mcp/tools/`
   and add it to that file's exported array (a new area file also joins
   `MCP_TOOLS` in `tools/index.ts`). Fields: snake_case `name`, `title`, a
   model-facing `description` (side effects, whether it spends, whether it is
   asynchronous, what to call next), `input`/`output` Zod schemas (reuse the route's
   where it fits), `scopes`, worst-case `sensitivity`, `idempotent`, `routes`,
   `actionKeys`.
2. Classify every call that is not a plain read — `defineMcpTool` throws otherwise.
   Resolve the project from the target with `projectOf`, never from the caller, and
   `stamp(…)` the target when an approval should go stale if it changes.
3. Handle with `ctx.invoke(method, path, { body, query })` as the connection's user;
   return `{ data, links? }`, with `content` only for image blocks. Creating or
   job-starting tools take an `idempotencyKey`. Auth, admin, dev and credential
   paths are refused on the private router whatever a tool asks.
4. Regenerate the catalogue with `bun scripts/mcp-docs.ts`; `catalogue.test.ts`
   fails while [MCP_TOOLS](MCP_TOOLS.md) is stale, and checks unique snake_case
   names, spend wording, and that every scope is used. A new scope goes in
   `MCP_SCOPES` with its consent-page description.
5. Test in `tests/integration/mcp.test.ts` with real tokens, including approvals and
   idempotency.

## Before you open a PR

Run the same checks CI does; every one works inside a container via
`./scripts/bunx.sh <command>` if you do not have Bun on the host.

| Check | Command |
| --- | --- |
| Lint and format | `bunx biome check .` (`bunx biome check --write .` to fix) |
| Typecheck | `bunx tsc -p tsconfig.json --noEmit && bunx tsc -p apps/web/tsconfig.json --noEmit` |
| Unit tests | `bun test packages apps/api apps/worker apps/web` |
| Integration tests | `bun test tests/integration` |
| Web build | `cd apps/web && bun run build` |

Both tsconfigs matter — the root one does not cover `apps/web`. Integration tests
need compose Postgres/Redis; they use a throwaway database and Redis DB 5:

```bash
docker compose -f docker-compose.yml -f docker-compose.dev.yml up -d postgres redis
TEST_DATABASE_URL=postgres://<user>:<password>@postgres:5432/<db> \
TEST_REDIS_URL=redis://redis:6379/5 OM_NETWORK=openmanga_internal \
  ./scripts/bunx.sh bun test tests/integration
```

No test may spend money: unit/integration use in-process fakes, e2e
(`./scripts/e2e.sh <baseUrl>`) and smoke (`bun scripts/smoke.ts <baseUrl>`) run
against mocked providers ([TESTING.md](TESTING.md)).

**Sign off every commit** (Developer Certificate of Origin, no CLA):
`git commit -s -m "Your message"`, with `Signed-off-by:` matching your git identity.
Forgot? `git commit --amend -s` or `git rebase --signoff HEAD~<n>` — both rewrite
history, so force-push after. See [CONTRIBUTING.md](../CONTRIBUTING.md).

## Detail Files

- `~/workspace/custom-skills/jendral/openmanga-extending-detail-providers-prompts.md`
  — adapter shapes, credential verification/SSRF, pricing, flat-rate billing, mocks;
  prompt versioning, caller wiring, validation, manual mode. `muse.read` before §1–§2.
- `~/workspace/custom-skills/jendral/openmanga-extending-detail-exports-jobs.md`
  — export touch points/silent failures, `OutFile`, readiness, outbox, handlers,
  retry, SSE, queues, production steps. `muse.read` before §3–§4.
- `~/workspace/custom-skills/jendral/openmanga-extending-detail-presets-migration-api-mcp.md`
  — presets/colour rule, migrations/row types, route mounting/uploads/auth/CSRF/
  errors, MCP definition/classification. `muse.read` before §5–§8.
