# OpenManga AI pipeline detail — story bible, checks, style and budget

Story bible and timeline models and extraction, continuity check, colour mode/format/audio timing, film projects, prompt quality rules, content-policy hardening, and budget caps, batch pause and queue recovery. Open this for bible selection rules, continuity inputs and verdicts, style/format interactions, or budget and queue behaviour. Code paths are relative to `upstream/pr0h0__OpenManga/`. Overview: `upstream/pr0h0__OpenManga/docs/AI_PIPELINE.md`.

## Story bible

The project's canon, on the **Bible** page (`/projects/:id/bible`; `GET /api/projects/:projectId/bible`, data model
in [DATA_MODEL](upstream/pr0h0__OpenManga/docs/DATA_MODEL.md#story-bible-biblets)): **facts** (kind, subject, text, an optional inclusive chapter
range, `fixed` for a rule that must hold, `visual` for what can be seen) and a **character state timeline** (injury,
look, outfit, item, location, rank, knowledge or other, from a chapter and scene number on; a later look, outfit,
location or rank replaces the earlier one, the rest hold until their end chapter).

**What each step receives** (`bibleInEffect`, `packages/domain/src/bible.ts`, through `bibleFor` in
`packages/services/src/bible.ts`). Facts whose range covers the chapter and whose subject is the whole story (empty,
"world") or is someone or something the step is about; states in force there for the characters it is about; fixed
rules first; at most 40 facts and 40 states. An empty bible sends nothing.

| Step | Where it lands | About whom and what | At |
| --- | --- | --- | --- |
| Chapter planning | `project_data.bible` | characters and subjects the chapter's title, summary, text and beats mention | the chapter: states at its start plus changes during it, marked "from scene N" |
| Narration | `project_data.bible` | the chapter's cast on its panels, and what its text mentions | the chapter, as for planning |
| Panel prompt prep | `context.bible` | the page's characters, location and props, and what its beats mention | the page's scene |
| Panel images | `STORY CANON (must hold)` | the panel's characters, location and props | the panel's scene; visual facts and injury, look and item states only, at most 12 of each |

An outfit state that names one of the character's outfits also dresses them: outfit resolution
(`resolveOutfits`) uses it, reference image included, where no panel assignment or panel outfit text says
otherwise (source `bible`, before the default outfit). The image prompt leaves other outfit states out, since the
`WARDROBE` line already carries the worn outfit. `GET /api/projects/:projectId/bible?chapterId=` returns `inEffect`,
exactly what planning and narration of that chapter receive.

**Extract from story** (`POST /api/projects/:projectId/bible/extract`, `chapterId` for one chapter, `ai` and `batch`
as for any text step, paste mode included) queues a `bible_extract` job. `bible-extract` v1 reads the chapters'
text (headed `=== Chapter N: title ===`), the cast with aliases and outfits, places, props, world notes,
relationships, each chapter's memory (state changes and revealed facts) and the bible already there, and returns
`BibleExtraction`: facts with chapter numbers and states naming characters by name. Nothing is saved by the job.
The page shows the proposal to tick through; `POST /api/bible-extractions/:id/apply` saves the reviewed lists (or
the whole proposal), matching characters by name or alias (any case) and chapters by number, and skipping (and
listing) entries that match neither. It is claimed on the job in the same transaction, so a second apply is
refused with 409 `already_applied` unless `again: true`. **Discard** applies an empty list.

## Story timeline

The **Timeline** page (`GET /api/projects/:projectId/timeline`) lists the story's events in story-time order, not
telling order: a flashback sits where it happened. Each event has `when` (the story's words for the moment) and an
optional `day`, a story-day number on one scale, from which the page shows the time since the previous dated event,
flags a day that runs backwards, and gives each character's age at the event from their `birth` event. An event is
tied to the chapter (and scene number) that tells it, and the bible's character states, held from a chapter and
scene, are shown at the event they start from (`placeOnTimeline` in `packages/domain`). Events are added, edited,
deleted and reordered by hand, or **Extract from story** (`POST /api/projects/:projectId/timeline/extract`, one
chapter or all, paste mode included) queues a `timeline_extract` job: `timeline-extract` v1 reads the chapters'
text and the cast and returns `TimelineExtraction`. `POST /api/timeline-extractions/:id/apply` saves the reviewed
list: characters by name or alias, chapters by number, a dated event placed before the first existing event with a
later day; once only unless `again: true`. The timeline is not sent to planning or narration.

## Continuity check

`POST /api/projects/:projectId/continuity-checks` (`chapterId` for one chapter, else every chapter with panels or
narration; `ai` and `batch` as for any text step) answers with the chapter count and an estimate (about 2,500 tokens
plus some per panel, narration line and bible entry, priced at the chosen model's rate) until it is sent with
`confirm: true`; then it checks the budget against that estimate and queues one `continuity_check` job per chapter.
On the Bible page this is the *Continuity* and *Rule checks* tabs; MCP `run_continuity_check`.

`continuity-check` v1 receives, as data, the chapter's scenes (states and changes), its panels (ref `p<page>.<panel>`,
beat, cast with outfits and actions, continuity requirements, up to six lines of dialogue), its narration lines in the
project language (ref `n<number>`), at most 400 of each; the bible in effect at the chapter with refs (every fixed
rule in effect as `R<n>`, whoever it is about; facts `F<n>` and states `S<n>` about who and what the chapter
mentions); the previous chapter's summary, closing state, changes and revealed facts, earlier revealed facts, and the
next chapter's summary. It returns `ContinuityReport`: findings (severity, message, where, the quoted line, the ref it
contradicts and that entry's text) and a pass, warn or fail for every `R<n>` (one it leaves out counts as pass). It is
told to report only real contradictions with the data, not style or quality.

The handler resolves refs to the panel (and its page), the narration line, the scene or the chapter and to the
bible fact, replaces the chapter's open findings and skips any that matches (place and quote) one already ignored or
explained. The queue (`GET /api/projects/:projectId/continuity`, MCP `get_continuity_report`) links each finding to
where it is fixed; `PATCH /api/continuity-findings/:id` marks it `fixed`, `ignored` (with a reason) or `open` again,
and `POST /api/continuity-findings/:id/explain` saves a new bible fact (source `continuity`) and marks it `explained`.
The same report lists every fixed rule with its verdict per chapter from that chapter's latest finished check, and
the worst of them. Rules are checked against the text of the production only: no vision model looks at the artwork.

## Colour mode, format and audio timing

- **Colour mode wins over the preset**: `styleSection()` drops a preset's monochrome `colorPolicy` line for a
  full-colour project and drops `screenTones` entirely, so one prompt never carries both "Black and white with grey
  tones" and "Full color artwork" (measured: seinen presets rendered monochrome in colour projects).
- **`projectType` is direction, not a label**: each type adds a format line (manga ink values, manhwa polished
  digital, webtoon phone-legible, comic bold inking, storybook painterly).
- **Photoreal styles**: a style definition with `photoreal: true` (the built-in **Realistic** preset, or a style
  described from a photograph) replaces the format line with live-action cinematography, calls the images
  "live-action film" in every opening line, and asks for a "photorealistic live-action film still" instead of a
  panel. In a project that is not full colour it asks for black-and-white photography instead of the colour mode's
  ink and screentones.
- **Audio**: TTS segments are silence-trimmed when stored (`TTS_TRIM_SILENCE`, `TTS_TRIM_THRESHOLD_DB` −45 dBFS,
  `TTS_TRIM_KEEP_MS` 25 ms), so `pauseAfterMs` (350 ms) and the video breath (`VIDEO_BREATH_MS` = 150 ms in
  `packages/domain/src/video.ts`) are the only pauses at a cut. Untrimmed cached audio is not reused. Before this,
  every shot change carried ~1.2 s of silence (24.6% of a film).

## Film projects and video

`settings.format` is `comic` or `film`. A film project plans with `shot-planning` instead of `page-planning`: one
full-frame 16:9 shot per page, no bubbles, and page geometry forced to `FILM_PAGE` (1920×1080, no margin or gutter).
Both formats export video — `video_pages` (page cut) and `video_panels` (panel cut) — and
`GET /api/video-preview?cut=page|panel` returns the same shot list and narration the renderer uses, so
`apps/web/src/features/video/VideoPreview.tsx` previews the cut in the browser without encoding anything. The render
itself is deterministic ffmpeg work in the worker: see `upstream/pr0h0__OpenManga/docs/DEPLOYMENT.md` for the export list and
`upstream/pr0h0__OpenManga/docs/VIDEO_EXPORT_REFERENCE.md` for the frame-level rules.

## Prompt quality rules

Rules that came from production output, all versioned (old text versions stay registered for reproducibility) —
`story-analysis` v3, `page-planning` v7, `shot-planning` v4, `panel-prompts` v5, `narration` v6 and the image
templates:

- **Bibles are drawable**: concrete descriptors, apparent age as a range, one default outfit with colours and
  materials; `immutableTraits` are 3–6 physically visible markers only (never abilities, knowledge or plot facts —
  "cannot read" once reached every image prompt); neutral body wording.
- **Panels are one frozen moment**: one visible action per character, no action sequences or invisible inner states;
  exactly the visible characters with frame positions; lighting names source, direction and colour temperature; scenes
  open wide; no more than two identical shot types in a row; readable text (screens, signs, documents) is never the
  subject.
- **Narration flows**: never mentions panels, pages or images, varies openings, one tense and point of view, hook at
  the start and a turn at the end, TTS-friendly (no brackets or symbols).
- **Images**: full-bleed with no drawn margins, bands, borders or panel lines (all seen in generated art); no readable
  writing on screens or signs; correct anatomy and hands; reference sheets without labels or swatches and fully in
  frame; masked edits blend line weight, shading and lighting at the mask edge.

Checked live on DeepSeek on 2026-09-16, on the then-live analysis v2 and planning v5: both validated without repair; immutable traits were all
visual, bibles lint-clean, no repeated shot types, no distress-lighting panels under a warm art direction.

## Content-policy hardening

Image moderators (Meta Muse most of all) block borderline prompts probabilistically, so a harmless scene can fail some
of the time. Five layers, all visible to the user:

- **Wording lint** (`packages/domain/src/content-lint.ts`): body-harm vocabulary (underweight, gaunt, hollow cheeks,
  sallow, scar, burn, bruise, wound…) in the character fields that actually reach image prompts (appearance,
  distinctive features, wardrobe, outfits, immutable traits — not personality). Returned as `contentWarnings` on
  character create/edit/detail and counted on cast cards, with neutral suggestions. Warnings only.
- **Stale references**: every reference stores `source_fingerprint`, a hash of its version's prompt-visible
  description when the image was made. When a draft description changes, its references report `stale: true` — the old
  image still shows the old look and is attached to every panel. Migrating panels onto a version with no fresh
  approved reference returns 409 `no_approved_reference` unless `force: true`.
- **Art direction binds planning**: in live `page-planning` v7 and `panel-prompts` v5 the planner
  receives `artDirection` (preset, lighting, custom style) and must keep `lighting` and `emotion` inside it — no
  horror lighting or distressed moods in a warm comedy, and never lone figure + underlighting + distressed mood +
  high or tilted camera together.
- **Preflight** (`GET /api/projects/:id/preflight?chapterId=`, also returned with the bulk-generation estimate):
  panels carrying harm vocabulary, the distress combination, and stale or missing references — before anything is
  spent. It reports credential readiness alongside.
- **Provider policy + fallback**: Meta's image provider softens unambiguous harm words before sending (reported as
  `softened`, logged). When a *panel generation* is blocked with `content_policy`, the worker retries it **once** on
  the project's fallback provider (`settings.contentPolicyFallback`, Settings → Content filter fallback: opt-in, off
  by default, must name one of the user's own credentials, and never the provider/model that just refused) and sets
  `panels.review` so the panel shows "needs review" until dismissed. Other failures never switch providers.

Reference derivatives are sized per provider — see `upstream/pr0h0__OpenManga/docs/IMAGE_REFERENCES.md`.

## Budget cap, batch pause and queue recovery

- **Budget cap** (`settings.budgetUsd`, **$5** on a new project): the API refuses new AI work with 402
  `budget_exceeded` once recorded spend reaches the cap; the web client asks and retries with
  `x-allow-over-budget: 1`. Bulk estimates include the budget, a confirmed bulk run is refused when its estimate
  would reach the cap, and queued batch jobs re-check it when they start, pausing the batch instead of overspending.
- **Server budget ceiling** (Admin → Usage, default `INSTANCE_BUDGET_USD_MONTHLY`): the whole server's spend this
  calendar month (UTC). Checked before the project cap at the same points (`assertBudget`, the worker's batch gate),
  refused with 402 `instance_budget_exceeded`, which no header overrides. Batches pause and production runs pause
  exactly as at the project cap.
- **Pause/resume batches**: `POST /api/generations/batches/:batchId/pause|resume`. Pausing removes not-yet-started
  jobs from Redis and marks them `paused` (reason in `failure_reason`); running jobs finish. A job failing with `auth`
  or `quota` pauses the rest of its batch automatically. Resume re-arms the jobs' outbox rows — same job ids, so
  BullMQ dedupes.
- **Production runs** never ask to go over: a run can only start when the project has a cap, and a
  `budget_exceeded` refusal pauses the run until the cap is raised (see the production-runs detail file).
- **Queue recovery**: the worker re-publishes `queued` generation, audio and export jobs whose Redis entry has
  disappeared (15 s after startup, then every 5 minutes), so a Redis flush or restore never strands jobs.
