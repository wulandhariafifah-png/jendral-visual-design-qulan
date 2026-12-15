# OpenManga extending — export, job and production-run detail

Detail for §3–§4 of `upstream/pr0h0__OpenManga/docs/EXTENDING.md`. Open when adding an
export kind, a generation kind, a queue, or a production-run step; the main document
holds the checklists.

## Export kinds: the six places, and which fail silently

Exports are deterministic compositions — no AI (invariant 7). Six places name a kind;
the compiler checks two of them (`buildExport`'s switch and `EXPORT_AREAS`).

1. `ExportKind` in `packages/db/src/schema/jobs.ts`. No migration: `export_jobs.kind`
   and `exports.kind` are `text` columns with `.$type<ExportKind>()`. The type is
   re-exported from `@openmanga/db/types` for the web app.
2. A `case` in the `switch (job.kind)` inside `buildExport`
   (`apps/worker/src/handlers/export.ts`). Compiler-enforced: `buildExport` returns
   `Promise<OutFile[]>` and the switch has **no `default:`**, so a new `ExportKind`
   without a case makes the end of the function reachable and `tsc --noEmit` fails.
   The pairing works both ways, which is why steps 1 and 2 cannot drift.
3. `EXPORT_AREAS` in `packages/services/src/readiness.ts` (below).
4. The `kind` enum in `ExportOptions` (`apps/api/src/routes/exports.ts`). This Zod
   schema is both the runtime validator and the OpenAPI body (`openApiSpec` runs
   `z.toJSONSchema` over it), so there is no separate docs edit. Nothing in the type
   system links `z.enum([…])` to `ExportKind`; forget it and every POST for the new
   kind is rejected 400.
5. A `KINDS` entry in `apps/web/src/features/exports/ExportsPage.tsx` (below).
6. Recommended, unchecked: the integration loop in
   `tests/integration/flow.test.ts` (asserts output magic bytes) and
   `scripts/smoke.ts`. Neither fails if skipped, so a new kind is untested until added.

A kind that runs for many minutes also goes in `RENDER_EXPORT_KINDS`
(`packages/queue/src/names.ts`, re-exported from `packages/queue`; currently
`video_pages`, `video_panels`, `video_shorts`, `project_import`, `social_publish`) so
it takes the `render` queue instead of `export` and cannot hold up the quick exports.
`packages/services/src/jobs.ts` derives its `RENDER_KINDS` set from that list.

### OutFile, streaming, temp dir, progress

```ts
type OutFile = { name: string; mime: string; width?: number; height?: number; durationMs?: number } & (
  | { data: Uint8Array }
  | { path: string }
);
```

`{ data }` is in-memory bytes; `{ path }` is a file already on disk. **Large outputs
stream to disk** — multi-file exports build through `ZipWriter`
(`apps/worker/src/lib/zip.ts`, stored uncompressed, only the current entry in memory)
and return `{ path: await zip.close() }`; video exports return the rendered file's
path. An entry too large for memory goes in with `zip.addStream(name, stream, size)`
from `deps.assets.storage.stream(key)`, as `youtube_package` does with the video it
repackages; past 4 GiB the archive switches to ZIP64 by itself. A PDF is written page
by page with `PdfWriter` (`apps/worker/src/lib/pdf.ts`), a CBZ or EPUB with
`writeBook` (`apps/worker/src/lib/ebook.ts`) from an async generator of rendered
pages; both return `{ path }`. Single small outputs (a timeline JSON, an `.srt`)
return `{ data }`. `AssetService.store` accepts the same `{ data } | { filePath }`
split, so either is stored without a round trip through memory.

Everything runs inside `withTempDir(deps.config.TEMP_ROOT, …)` and receives `dir`. A
`{ path }` pointing outside `dir`, or a file created after the callback returns,
produces an asset row pointing at a deleted file.

Call `progress(p)` as you go. That helper is not only the progress bar: it writes
`export_jobs.progress`, publishes an `export.updated` event, and throws
`ExportCancelled` if the row came back as `cancel_requested`. **A kind that never
calls `progress()` cannot be cancelled mid-run.**

### Readiness areas

An "area" is a content domain the kind depends on; there are exactly two, `art` and
`narration`, declared on `ReadinessIssue.area`.

```ts
export const EXPORT_AREAS: Record<Exclude<ExportKind, "project_import">, ("art" | "narration")[]> = {
  png_pages: ["art"],
  …
  video_panels: ["art", "narration"],
};
```

The key type is every `ExportKind` except `project_import`, so the compiler asks
for the entry. Choose the
areas carefully: they decide which readiness issues block the export
(`issuesForExport`), and a kind given too few ships blank panels or silent narration
while reporting success. Use `[]` deliberately (as `project_json` does) when a kind
genuinely depends on nothing.

### API and web traps

Per-kind option buckets (`pdf`, `webtoon`, `audio`, `video`) live on the
`ExportOptions` schema. The worker re-declares them as a local `Opts` type and casts
the job's `options` to it — the cast is unchecked, so an option added to the Zod
schema but not to `Opts` is silently `undefined` in the worker.

There is a **hardcoded chapter-required list** in the POST handler
(`["narration_audio", "timeline"]`; every page-based kind may cover the whole
project, and the web app's `WHOLE_PROJECT` set offers that option). A chapter-scoped
kind missing from it is accepted with no `chapterId` (or `pageIds`), then fails in
the worker with `UnrecoverableError("No pages to export")` — a 202 followed by a
failed job instead of a 400.

MCP's `create_export` (`apps/api/src/mcp/tools/exports.ts`) takes this same schema, so
agents can request the new kind at once; add it to the kinds its `description` lists,
then regenerate `upstream/pr0h0__OpenManga/docs/MCP_TOOLS.md` with
`bun scripts/mcp-docs.ts`
(`catalogue.test.ts` fails while the committed file is stale).

The route returns `202 { job }`, never a file. Downloads go through the CDN asset
route (`apps/api/src/routes/assets.ts`, `cdnRoutes.get("/a/:id")`), which authorizes,
then hands off to nginx with `X-Accel-Redirect`, or redirects to a signed URL with S3
storage (invariant 10). Nothing to add there.

In `ExportsPage.tsx`, `KINDS` entries are `{ value, label, chapter }`;
`chapter: true` shows the chapter picker. `needsChapter` does
`KINDS.find(…)!.chapter` — a non-null assertion, so a kind that reaches this page from
elsewhere without a `KINDS` entry is a runtime crash, and the job list falls back to
the raw snake_case value. The same file keeps `AREAS`, a **client-side duplicate of
`EXPORT_AREAS`** (it exists because `packages/services` is server-only) used for the
readiness preview, plus a `USES_LANGUAGE` set and `isVideo()`. Forgetting `AREAS`
makes the sidebar promise "nothing missing" immediately before the POST returns
409 `export_not_ready`. No web type change: `ExportListItem` in
`apps/web/src/api/types.ts` is derived from the DB row types.

## The outbox rule

Long AI work always goes through the queue, and a job row is always written with its
outbox row in the same transaction (invariant 8). Three job families exist:
**generation jobs** (`generation_jobs`, one shared runner), **audio jobs**
(`audio_jobs`), and **export jobs** (`export_jobs`).

`JobService` (`packages/services/src/jobs.ts`) never touches Redis. It takes a
transaction from the caller and writes the job row, its inputs and the outbox row
together:

```ts
await addToOutbox(tx, {
  queue,
  jobName: j.kind,
  jobId: job!.id,
  payload: { jobId: job!.id, kind: j.kind },
  priority: j.priority,
});
```

`addToOutbox` is `onConflictDoNothing()` against
`uniqueIndex("outbox_job_uq").on(queue, jobId)`, which makes enqueueing idempotent.
`OutboxDispatcher` (worker loop every second, plus an API "kick" after commit)
publishes pending rows with `FOR UPDATE SKIP LOCKED` and `jobId = <job row id>`, so
BullMQ dedupes too. Never call `queue.enqueue` from a route: a crash between commit
and enqueue would strand the job, and a crash the other way would run a job whose row
does not exist.

The producer side is always the same three lines:

```ts
await deps.db.transaction(async (tx) => { …; await deps.jobs.createGenerationJob(tx, { … }); });
await deps.jobs.kick();
return c.json({ job }, 202);
```

## A new generation kind

1. Add the value to `GenerationKind` (`packages/db/src/schema/jobs.ts`). No migration
   (`kind` is `text`).
2. Add the kind to `QUEUE_FOR_KIND` (`packages/services/src/jobs.ts`), a
   `Record<GenerationKind, QueueName>`, so the compiler catches a missing entry. The
   chosen queue is also stored on the row (`generation_jobs.queue`); cancel, pause and
   queue reconciliation all read it from there.
3. Write the handler in `apps/worker/src/handlers/*.ts` with signature
   `(deps: WorkerDeps, job: GenerationJob) => Promise<Record<string, unknown>>`; the
   returned object is stored in `generation_jobs.result`. Inside a handler:
   - Resolve the provider with `deps.resolver.forJob("text" | "image", job)` — it
     reads the run's stored `parameters.ai` choice, so retries use the same key and
     model (invariant 1).
   - For text, call the shared `structured()` helper in `handlers/text.ts` rather
     than the provider directly; it records usage, stamps the provider request id
     and stores the compiled prompt.
   - Poll `isCancelRequested(deps, job.id)` between expensive steps and
     `throw new JobCancelledError()`. Cancelled output is never activated
     (invariant 5).
   - Throw `InputError` for "the thing this job referenced is gone" — it classifies
     as `invalid_input` and does not retry.
   - Publish a domain event with `deps.events.publish(projectId, …)` for anything
     the SPA shows.
4. Register the handler in `GENERATION_HANDLERS` (`apps/worker/src/processors.ts`),
   also a `Record` over the kinds (every kind except `expert_extract`, which may have
   no project and is dispatched on its own; the map also spreads `TEXT_HANDLERS`), so
   this is compiler-checked. A text kind that should be able to run in a provider
   batch also goes in `TEXT_HANDLERS` (`apps/worker/src/handlers/text-handlers.ts`):
   the batch submitter harvests each job's request by running the handler from that
   map.
5. Add the producer — a route that creates the job in a transaction and kicks the
   dispatcher. Pick a priority from `PRIORITY` in
   `packages/domain/src/permissions.ts`
   (`interactive: 1, single: 2, page: 5, chapter: 8, maintenance: 10`).
6. Nothing else. `apps/worker/src/main.ts` needs no change (the generation queues —
   `text-ai`, `image-generation`, `image-edit`, `image-batch` — share one processor),
   and no new SSE event type is needed: status transitions ride the existing
   `job.updated` event, published by `publishJob` in the runner.

## Retry classification

`runGenerationJob` (`apps/worker/src/lib/runner.ts`) owns attempts, cancellation,
failure messages and events. `userFacingError` maps the thrown error to a
`(code, message)` pair: a `ProviderError` contributes its own code and `userMessage`,
`JobCancelledError` → `cancelled`, `InputError` → `invalid_input`, anything else →
`internal` with a generic message (the real one is logged and persisted to
`error_events`, never returned). Then:

```ts
const RETRY_ANYWAY: string[] = ["content_policy", "invalid_json", "invalid_response"];
const categories = code === "content_policy" ? policyCategories(…) : [];
const retryable =
  (e instanceof ProviderError && e.retryable) || (RETRY_ANYWAY.includes(code) && categories.length === 0);
const attemptsLeft = bullJob.attemptsMade + 1 < (bullJob.opts.attempts ?? 1);
```

So the provider-level `retryable` flag (from `RETRYABLE` in
`packages/domain/src/provider.ts`) is widened at the job boundary: content-policy
refusals and unrepairable JSON get their attempt budget, because image moderators are
nondeterministic and the repair path often just needs another sample. The exception is
a refusal that names its safety categories: that verdict repeats on every attempt, so
it fails at once. Retrying puts the row back to `queued` with `"… Retrying…"` in
`failureReason` and rethrows so BullMQ re-queues with exponential backoff (3 attempts,
5 s base, ±50% jitter, set in `BullJobQueue.enqueue`). Exhausted or non-retryable
failures set `status: "failed"` with `failureCode`/`failureReason`, reset the panel,
**auto-pause the rest of the batch on `auth` or `quota`**, and throw
`UnrecoverableError` so BullMQ stops.

If you add a `ProviderErrorCode`, add its entry to `USER_MESSAGES` in
`packages/domain/src/provider.ts` — it is a `Record<ProviderErrorCode, string>`, so
the compiler will ask.

## Progress and SSE events

Generation handlers do not report fractional progress; the runner publishes status
transitions. Export jobs are the progress model (see above).

Events are declared as the `AppEvent` union in `packages/queue/src/index.ts`:
`job.updated`, `panel.updated`, `reference.updated`, `analysis.updated`,
`chapter.updated`, `audio.updated`, `export.updated`, `narration.updated`,
`production.updated`. `EventBus.publish` writes to `om:events:project:<id>` on Redis
pub/sub; the API streams it at `GET /api/projects/:projectId/events`
(`apps/api/src/routes/system.ts`, with `x-accel-buffering: no` and a ~14 s ping).
**A new event type needs a matching `case` in `invalidateFor` in
`apps/web/src/api/hooks.ts`**, or the SPA receives it and invalidates nothing.

## Adding a whole queue

Rarer, more work: add the name to `QUEUES` (`packages/queue/src/names.ts`,
re-exported from `packages/queue/src/index.ts`), add a processor in
`apps/worker/src/processors.ts`, add an entry to the `start` map in
`apps/worker/src/main.ts` (typed by `QueueName`, so the compiler asks for it) with a
concurrency setting in `packages/config`, add the queue to the test harness
(`tests/integration/harness.ts`), add a `createExportJob`-style creator that calls
`addToOutbox`, and extend `JobService.reconcileQueue` — it only walks the three known
job tables, so a fourth would not be recovered after a Redis flush.

## A production run step

Production runs (`apps/api/src/lib/production.ts`) are not a queue: the API process
advances each running run every 10 s (`tickProductionRuns`, started in
`apps/api/src/server.ts`) and after each start or continue. A step does its work by
calling the same REST routes a person would, in-process and as the run's user, through
a private router built from `mountApiRoutes` — so access checks, preflight and the
budget cap all apply, and a new step never creates jobs itself. (The render steps pass
`acknowledgeIssues: true`, so readiness issues do not stop them.)

1. **Add the key to `STEPS`** in the order it should run, and a label to
   `STEP_LABELS` (a `Record` over `STEPS`, so the compiler asks for it). If an option
   turns it on or off, filter it in `initialSteps`, and add the option to
   `RunOptions`, to `StartRun` in `apps/api/src/routes/production.ts`, to the
   `options` column type on `productionRuns` (`packages/db/src/schema/projects.ts`)
   and to the checkboxes in `apps/web/src/features/project/ProductionRun.tsx`.
2. **Add its starter to `START`.** This is a `Record<string, …>` looked up with `!`,
   so a missing entry is not a compiler error: the step fails at runtime. The starter
   calls routes with `x.call(method, path, body)` — `text(x)` carries the run's text
   AI choice and the batch flag from the project's `batchPolicy`; image steps pass
   `image(x)` plus `batch: imageBatch(x.project)` — and returns
   `{ status, jobIds | exportJobId, note }`: `running` to wait, `done` or `skipped`
   to move on. Skip what already exists — a second run on a finished project must not
   spend again (the integration test asserts this).
3. **Completion is generic.** `check` waits for every job in `jobIds` (or the
   `exportJobId`) to reach a final state; a step that queues other work (as `audio`
   does) needs its own branch there. Only `analyze` fails the run on a partial
   failure; elsewhere failures become a note unless every job failed.
4. **A review step** is a key starting with `review_` that returns
   `{ status: "review", note }`; it is dropped unless `reviewGates` is on, and the run
   waits there until `POST /api/production-runs/:id/continue`.

A route refusing with `budget_exceeded` (or 402) pauses the run instead of failing it.
Runs are advanced under an in-process guard, which assumes a single API process.
