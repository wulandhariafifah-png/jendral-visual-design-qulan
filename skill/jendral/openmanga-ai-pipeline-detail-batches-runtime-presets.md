# OpenManga AI pipeline detail — provider batches, target runtime and presets

Provider batch lifecycle and full-queue waiting, target runtime maths, and production presets, templates, channel profiles and policies. Open this for batch limits and retries, runtime budgets, or profile setting keys. Code paths are relative to `upstream/pr0h0__OpenManga/`. Overview: `upstream/pr0h0__OpenManga/docs/AI_PIPELINE.md`.

## Provider batches (half price, up to 24h)

Bulk image generation (panels, or every character, location or prop reference) and the text steps (story
analysis and rewrite, chapter planning, panel prompts, narration text, consistency check, image description,
YouTube package, story bible extraction, continuity check) can be sent to a
provider's batch API instead of running now, at half the interactive price: `batch: true` on the request, or
**Send as a provider batch** in the bulk dialog. OpenAI and Google only; a batch request on any other provider is
refused with 400 (in `AI_MOCK_MODE` it simply runs normally). A consistency check queued after a batched panel is
batched too. See
[COSTS](upstream/pr0h0__OpenManga/docs/COSTS.md#provider-batches-half-price-up-to-24h) for the pricing and the provider table.

The lifecycle is two-phase, because no handler may wait hours inside a worker slot:

1. **Submit.** Jobs are written but not queued. One `image_batch_submit` / `text_batch_submit` job collects them,
   chunks them to the provider's binding limit (OpenAI: enqueued input tokens, `OPENAI_BATCH_MAX_ENQUEUED_TOKENS`
   with 20% headroom; Gemini: the 20 MB inline payload), submits, and parks each job at `submitted`.
2. **Poll and ingest.** A `batch-poll` scheduler (`BATCH_POLL_INTERVAL_SECONDS`) reads finished batches and feeds
   results through the ordinary path: images finalize/activate as usual, text jobs go back on their own queue with
   the answer attached so their handler replays it and applies it unchanged.

Text batching needs no per-handler work: the provider is swapped for one that records the request on the way out
and replays the batch's answer on the way back, so each handler's validation, appliers and usage accounting run as
in a synchronous run. A batched answer that fails schema validation is repaired with one live call.

Spend is recorded against a `:batch` model at half rate, so batch cost is visible separately and the budget cap
sees the real figure. Each chunk's idempotency key is derived from the job ids in it and echoed in the provider's
own metadata, so a crash between submitting and persisting finds the batch already paid for instead of buying a
second one.

**A full provider batch queue is waited out, not failed.** OpenAI caps the tokens an organisation may have
enqueued per model across all its unfinished batches (`token_limit_exceeded`, "Enqueued token limit reached"), and
Google has an equivalent enqueued-tokens quota. A refusal arrives either on the create call or, for OpenAI, as a
batch that is accepted and then fails validation without running. Either way nothing ran and nothing was billed,
so (`apps/worker/src/lib/batch-wait.ts`):

- Chunks already accepted stay submitted. The submitter stops at the first refused chunk, since the rest would be
  refused the same way.
- The refused jobs stay `queued`, with `parameters.queueWait = { since, nextAt, tries, reason }`. The `batch-poll`
  scheduler resubmits them when `nextAt` passes, after 5, 10 and 20 minutes and then every 30. It re-checks the
  project budget first, as the runner does.
- Each round adds `:w<tries>` to the chunk's idempotency key. A batch that was accepted and then refused still
  exists under its old key, and reusing that key would adopt the refusal instead of submitting again.
- After 24 hours of waiting the jobs fail with `batch_queue_full` and say why. By then every earlier batch has
  completed or expired, so something else is holding the queue.
- Most refusals are avoided up front: a key may have at most `BATCH_MAX_IN_FLIGHT_IMAGE` (4) image batches and
  `BATCH_MAX_IN_FLIGHT_TEXT` (16) text batches in flight per provider and model (queued or running at the provider;
  0 = no limit). The submitter checks the count before it builds any request, submits only as many chunks as fit, and
  holds the rest as `queueWait.held`. Held jobs show as waiting too, but the poller retries them on every pass,
  after ingesting, so a slot freed by a finished batch is filled in the same pass. They have no deadline, and they
  keep their idempotency round, because nothing was sent. The count is per user rather than per credential: one user
  with two keys for the same provider shares one limit.
- The batch banner and `GET /api/projects/:projectId/generations/batches` show the state `waiting` (or `submitted`
  while other chunks are at the provider) with `queueWaitUntil`: "waiting for room in the provider's batch queue,
  next try at HH:MM". Pause and cancel work as for any queued batch job. The maintenance sweep for stranded batch
  jobs only fails jobs whose submit job failed, so it leaves these alone.

## Target runtime

`settings.targetRuntime = { minutes, wordsPerMinute (150), minShotSeconds (4), maxShotSeconds (8) }`, set in
Project settings → Target runtime, aims the video at a length. `runtimeBudget` (`packages/domain/src/runtime.ts`)
splits `minutes × wordsPerMinute` narration words across chapters in proportion to each chapter's source text,
turns each share into shots at the middle of the allowed shot length, and into a page target (shots ÷ 3.5 for a
comic, one page per shot for film and vertical strips, capped at 60). With a target set:

- a chapter plan requested without `targetPages` is asked for that chapter's page target;
- narration text requested without `wordsPerPanel` uses `wordsPerPanelFor`, the words per panel that land the
  chapter on its word share, kept between what the shortest and longest shot hold (and within 5–80), instead of
  `settings.narrationWordsPerPanel`;
- the Exports page starts the video's minimum hold at `minShotSeconds`.
- story analysis (`story-analysis` v3) is told the length and asked for at least `chaptersForRuntime` chapters: as
  many as keep each chapter's share within 80% of what one plan holds (60 shots for film and strips, about 210
  panels for comics). A 3-hour film at 6–12 s shots asks for 25. `GET /api/projects/:projectId/runtime` reports that
  number as `neededChapters` and marks a chapter whose share needs more than one plan (`capped`); the settings page
  warns about both.

`GET /api/projects/:projectId/runtime` returns each chapter's budget (words, shots, pages) beside what is planned and
written so far, and the minutes the current narration adds up to at that pace.

## Production presets, templates and policies

A new project can start from a production preset (`packages/domain/src/presets.ts`, listed by
`GET /api/production-presets`) or from one of the user's saved templates: `preset` on `POST /api/projects` is a
preset key or `template:<id>`, and its settings are merged into the new project's (the wizard fills type, format,
style and colour mode from it). The presets are *YouTube recap* for 30 minutes, 1 hour, 2 hours and 3 hours (film,
low quality, a target runtime, main-only references, text now and images in batches, longer shots for the long
ones), *Manga chapters*, *Webtoon episodes* (medium quality,
all references, no batching) and *Economy draft*. **Save as template** (`POST /api/projects/:projectId/template`)
stores a project's type, format, colour mode, language, style and settings in the user's settings
(`projectTemplates`, at most 50; the thumbnail, YouTube text and page size are left out); story, cast and files are
never copied. Templates are listed and deleted (`DELETE /api/auth/templates/:id`) in Account.

**Channel profiles** sit one level above: a template is a kind of project, a profile is who publishes it. A profile
(Profiles in the top bar; `GET/POST /api/channel-profiles`, `PATCH`/`DELETE /api/channel-profiles/:id`) names a
`preset` (a preset key or `template:<id>`) and carries the settings in `PROFILE_SETTING_KEYS`
(`packages/schemas/src/editor.ts`): image quality, reference and batch policy, target runtime, narrator voice and
speed, the pronunciation dictionary (replaced as a whole; applying it re-hashes the narration segments it changes,
so only their audio goes stale), lettering (the font the video cards use), `video` (scene-break fades, logo watermark, intro and outro cards,
`output` aspect and resolution), `thumbnailStyle` (headline side) and `youtubeRules`. A key the profile leaves out
stays as the preset or project has it. `profileId` on `POST /api/projects` (the wizard's *Channel profile*, MCP
`create_project`) uses the profile's preset when `preset` is not given, then copies its settings on top and records
`settings.channelProfile` `{id, name, appliedAt}`. Nothing stays linked: **Re-apply profile** on the overview calls
`POST /api/projects/:projectId/apply-profile`, which lists the changes (`from` → `to`, `video` per part) and copies
them only with `confirm: true`; format, type and style are never changed. **Save as channel profile** in Project
settings (`POST /api/projects/:projectId/channel-profile`) makes one from a project. Profiles live in the owner's
`users.settings.channelProfiles` (at most 50), so another user's profile id is simply not found.

The logo: assets belong to a project, so a profile's logo is an account asset instead (`project_id` null, owned by
the user, `metadata.role = "profile_logo"`, uploaded with `POST /api/channel-profiles/logo`), served only to its
owner like an expert chat's images. Applying the profile copies it into the project as a new asset of the project, so
the video renderer's "a watermark is an image of this project" rule holds and either can be deleted on its own;
re-applying compares the logos by hash and copies nothing when it is unchanged. Saving a profile from a project
copies the project's logo out the same way, and deleting a profile (or replacing its logo) removes the account copy.

A video export with no `video.height` or `video.aspect` uses the project's `settings.video.output` (else 1080 and
16:9; Shorts stay 9:16), and a thumbnail with no `side` uses `settings.thumbnailStyle.side`.

Two settings, under Project settings → Production:

- `referencePolicy` — `all` (default) or `main`: bulk reference runs skip minor characters, and locations and props
  used in fewer than two panels. See [IMAGE_REFERENCES](upstream/pr0h0__OpenManga/docs/IMAGE_REFERENCES.md).
- `batchPolicy` — how a production run spends: `interactive` (default, everything now), `images` (text now, bulk
  images as provider batches), `hybrid` (text steps as provider batches, images now) or `cheapest` (text and bulk
  images as provider batches; the thumbnail is drawn now). A step is batched only when its key's provider has a batch
  API (`BATCH_CAPABLE_PROVIDERS`: OpenAI, Google) and the text choice is not paste mode, so a DeepSeek text key runs
  now under any policy instead of being refused. It applies to production runs
  only; a run started by hand still chooses `batch` itself.
