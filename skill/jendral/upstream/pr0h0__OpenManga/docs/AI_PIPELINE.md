# AI pipeline

Story → analysis → cast/world → references → chapter planning → panel prompts → panel art → lettering →
narration → export. Long AI work runs as queued jobs; narration synthesis (`audio_jobs`, `tts` queue) and
exports (`export_jobs`, `export` queue) are separate families (`docs/ARCHITECTURE.md`, `docs/PROMPT_SYSTEM.md`).

**Review before apply**: extraction/fix jobs (bible, timeline, expert output, video edit,
narration fix) save nothing until the user applies a reviewed list; a second apply is 409 `already_applied`
unless `again: true`. **Nothing is overwritten**: regeneration, edits and uploads create new asset versions;
cancelled output is never activated. A job keeps its row, compiled prompt and cost after its image is deleted
(history shows `outputDeleted`, with **Restore image** while it is in the trash).

## Stages at a glance

Text steps (`text-ai`): `story_analysis` v3 (apply additive, diff previewable), `story_rewrite`,
`chapter_plan` (outline, then per-scene pages/shots/strips; batched: one `page-planning` v7 / `shot-planning`
v4 / `strip-planning` v3 call → scenes, beats, pages, panels, specs, bubbles/SFX, captions, memory),
`page_prompts` v5, `narration_text` v6, `panel_check` v3, `narration_retime`, `narration_lint`, `narration_fix`, `social_copy`,
`youtube_package` v2, `bible_extract`, `timeline_extract`, `continuity_check`, `story_coverage`,
`video_edit`, `lettering_translate`, `image_describe` v2, `expert_extract`; no-model: `audio_check`,
`narration_import` (Whisper). Image steps: character/prop/location/style references (canonical asset + draft
row), `panel_generation` v15 (comparison runs stay unactivated until picked), `coverage_sheet` (nine setups;
picks become strict guides), `panel_edit` v4, `cover` v4, `thumbnail` v1 (text composited by the app).

## Providers: no server keys, bring your own

Every text/image run uses a key a user added; the only server-side AI paths are `AI_MOCK_MODE` (in-process
fakes, the zero-key demo) and local Kokoro TTS. No credential → 422 `credentials_required`; preflight and the
bulk estimate report usable text/image keys. The content-filter fallback and vision check are opt-in and must
name the user's own credential. `ai: {manual: true}` opts out entirely: the prompt compiles, the job parks as
`awaiting_input`, and a pasted answer validated against the same schema finishes it, billed nothing (see
[WITHOUT_API_KEYS](WITHOUT_API_KEYS.md)). Timeouts/concurrency: `AI_TEXT_TIMEOUT_MS`,
`AI_TEXT_MAX_CONCURRENCY`, `AI_IMAGE_TIMEOUT_MS`, `AI_IMAGE_MAX_CONCURRENCY`; quality defaults to
`IMAGE_QUALITY=low`, sizes to `IMAGE_SIZES`.

Keys (DeepSeek, OpenAI, Anthropic, Google, Meta, OpenRouter, ElevenLabs, any public-HTTPS OpenAI-compatible
endpoint) are verified by listing models, AES-256-GCM encrypted, returned only as `…last4`, log-redacted,
owner-only, rechecked in the worker (`docs/SECURITY.md`). `ai: { credentialId, provider?, model? }` is
validated at request time and stored on the job (retries keep it); credential `kind` picks the implementation,
custom URLs must be public, `ProviderResolver` caches per credential+model (shared limiters/cooldowns).
`credentialId: null` refused outside mock; unpriced models record $0 until rated. Text: DeepSeek native,
Anthropic streamed, OpenAI-style streaming (OpenAI/OpenRouter/Meta/Google/custom). Images: OpenAI, Gemini,
Meta `muse-image-1.0` ($0.01 flat), OpenRouter. Voice: Kokoro default, OpenAI/Gemini/ElevenLabs, 24 kHz mono
WAV. Meta text streams (non-streaming may 504), omits temperature unless set; `*-contributor` is cheaper
because Meta may train on it. Gemini masks go as an instructed extra image; safety = non-retryable
`content_policy`, no image = retryable `invalid_response`. **Structured output**: extract → Zod validate → one
`json-repair` → fail clearly.

## Panel references, thumbnail and YouTube package

A panel generation attaches, in order, at most eight: approved character references (each followed by the worn
outfit's), location, props, project style, the panel's **layout guide** (user sketch/pose, always a slot),
and last the previous panel for continuity only. The guide is read for composition/framing/poses only
(`loose`/`strict`), never style or identity; masked edits omit it. It alone is sent large (lossless PNG fitting
1024 px, not the 192×288 derivative — a pose lives in thin strokes), and in strict mode a `POSE / LAYOUT`
section makes the sketch win over written composition (`docs/IMAGE_REFERENCES.md`).

The thumbnail draws 16:9 text-free art keeping the chosen side dark and clear; headline text stays in
`settings.thumbnail` and composites at request time (1280 px default), so rewording costs nothing; it never
replaces the cover. YouTube headlines preview on the same art and export as variants beside `titles.txt` for
A/B testing. The YouTube package writes titles/description/tags/pinned comment/headlines from title,
description, chapter summaries, cast and current headline, honouring `settings.youtubeRules` (title rules,
description template, tags first verbatim). Multi-chapter renders write `<name>.chapters.txt`; the
`youtube_package` export makes no AI call — it zips the newest full video of the scope with `.srt`/
`.chapters.txt`, thumbnail and text files, failing if text is unwritten or no video rendered.

## Experts

`/app/experts` chats with built-in/user experts; a chat keeps its own copy of the system prompt (adjustable
per chat), immune to later expert edits. A reply (`expert-chat` v2) gets a common frame (user's language for
replies, project language for material, project data is a summary — ask for full text when needed — follow the
art style), the prompt, project summary if any, last 40 messages and 4 recent images. *Generate image* draws
only the `IMAGE PROMPT:` line (references: attached images, named subjects' approved refs, style; ≤6). Replies
run async and stream (SSE ≤4/user); pending >20 min = restart-cut, shown failed. *Paste it yourself* completes
from a pasted answer. Usage `expert_chat`/`expert_image`; chat images are `source_image`, owner-only without a
project. Four *Use as* actions (New project, Premise, Outline, YouTube text) queue `expert_extract` jobs
snapshotting Q+A; apply uses ordinary routes, recorded and atomically claimed. A project-less concept is the
one project-less job (owner-only, server ceiling only).

## What each step is given

Instructions are fixed per template; data varies. Planning: chapter/beats, world notes, art direction,
character key/name/role/aliases/look/features/personality/mannerisms/outfits/protagonist flag, relationships,
location/prop summaries, previous closing state/changes/revealed facts + `earlierRevealedFacts`. Prompt prep:
scene/page purpose/pacing/emphasis/hook; per panel spec, characters by **name** (never an id), location,
props, dialogue. Narration: chapter, previous state/facts, world notes, cast, per-panel beat/emotion/dialogue.
Panel images: scene continuity/state, `continuityDeltas`, previous end state when unset, earlier requirements
filtered to who is in frame. Applying an analysis fills empty world notes/description.

## Story bible

The canon (**Bible** page): **facts** (kind, subject, text, optional chapter range, `fixed`, `visual`) and a
**state timeline** (injury/look/outfit/item/location/rank/knowledge/other from a chapter/scene; later
look/outfit/location/rank replaces, rest hold to end chapter). Steps get covering facts about the story or
their subjects plus in-force states: fixed first, ≤40+40, empty sends nothing. Planning/narration: the
chapter; prompt prep: the scene; images: visual facts + injury/look/item states (≤12) as `STORY CANON`.
A named outfit state dresses the character (source `bible`) unless the panel says otherwise. **Extract**
proposes for tick-review; apply matches name/alias and chapter number, listing non-matches. **Timeline** orders
by story time with day gaps/backwards flags/ages; never sent to planning/narration.
**Continuity check** (estimate-then-confirm, ~2,500 tokens plus per panel/line/bible entry) gets scenes,
panels, narration and the bible in effect with `R<n>`/`F<n>`/`S<n>` refs plus neighbouring chapters, and
reports only real contradictions: findings and a pass/warn/fail per fixed rule (omitted = pass). Findings
replace the chapter's open ones, skip ignored/explained matches, link to fixes; *explain* saves a new bible
fact. Text only — no vision model sees the artwork.

## Colour, format, film, prompt quality, content policy

Colour mode wins over the preset (full colour drops monochrome/`screenTones`); `projectType` adds a format
line (manga ink, manhwa, webtoon, comic, storybook); `photoreal: true` asks for live-action stills (B/W
photography if not full colour). TTS is silence-trimmed on store, so 350 ms segment pause + 150 ms video breath
are the only cut pauses. `settings.format`: `comic` or `film` (one 16:9 shot/page, no bubbles, 1920×1080);
both export video, preview returns the renderer's shot list, rendering is deterministic ffmpeg.

Prompt rules (versioned; old versions stay registered): bibles are drawable — concrete descriptors, age as a
range, one default outfit with colours/materials, `immutableTraits` 3–6 visible markers only, never abilities
or plot facts. Panels are one frozen moment: one visible action per character, exactly the visible characters
with positions, lighting naming source/direction/temperature, scenes open wide, ≤2 identical shot types in a
row, readable text never the subject. Narration never mentions panels/pages, varies openings, one tense/POV,
hook first, turn last, TTS-friendly. Images: full-bleed, no drawn margins/borders/readable writing, correct
anatomy, unlabelled reference sheets fully in frame, masked edits blend at the edge.

Content-policy hardening (moderators block borderline prompts probabilistically), five visible layers:
wording lint on body-harm vocabulary in prompt-visible character fields (warnings only); stale references by
description fingerprint (migrating without a fresh approved reference: 409 `no_approved_reference` unless
`force: true`); art direction binding planning's lighting/emotion; preflight before spending; provider
handling — Meta softens unambiguous harm words (reported/logged), and a panel blocked with `content_policy`
retries **once** on the opt-in fallback (user's own credential, never the refuser) flagged for review. Other
failures never switch providers.

## Budget cap, batch pause and queue recovery

Project cap `settings.budgetUsd` (**$5** new) refuses new AI work with 402 `budget_exceeded` at the cap; the
web client asks and retries with `x-allow-over-budget: 1`. Confirmed bulk runs are refused if the estimate
would reach it; queued batch jobs re-check at start and pause instead of overspending. The server monthly
ceiling (`INSTANCE_BUDGET_USD_MONTHLY`) is checked first, 402 `instance_budget_exceeded`, no header override.
Pausing a batch dequeues not-yet-started jobs as `paused` (running ones finish; `auth`/`quota` failure pauses
the rest; resume re-arms the same ids). Production runs require a cap and pause at it, never ask. The worker
re-publishes `queued` jobs whose Redis entry vanished (15 s after startup, then every 5 minutes).

## Narration

Pauses: `narrationPauseMs` 350 ms after segments, `sceneBreakPauseMs` 700 ms at scene/chapter ends, applied at
compose time; `narrationStyle` is per project so chapters share a voice. The pronunciation dictionary
(term → spoken) rewrites only what voices receive — narration/subtitles/lettering keep written text — and
segment hashes cover spoken text, so dictionary edits stale only changed segments. Lines carry `language`
(one track per language over the same art); narration endpoints, synthesis, readiness and exports accept
`language`, defaulting to the project's.

**QA**: deterministic checks at once (repeated openings, flat rhythm, name overuse, near-duplicates, restated
dialogue, open/close echoes, density); `semantic: true` adds AI repetition/frame-description checks. Findings
store per chapter/language/source with fingerprints; runs replace their source's set, reporting
found/introduced/remaining/resolved (ignored stays, refound fixed reopens). **Fix only what was flagged**
(other lines dropped); apply re-segments, keeps unchanged audio, re-voices changed, re-checks. **Audio check**
(no model) measures level/peak/clipping/stalls/EBU R128 loudness; fixed by a new take. **Coverage** weighs
paragraphs 1–5: left out (≥3 untold), told twice, room far from weight (panel share ≥2.5× or ≤1/2.5 story
share). **Import**: ffmpeg 24 kHz mono, Whisper timings, alignment; segments ≥half found are cut in surrounding
pauses; not-found keep audio, listed; imported takes stay current while text does.

## Vision QA and image description

Opt-in consistency check (`settings.consistencyCheck`) runs after new art activates: the vision model gets the
1024 px preview and expected cast in each panel's resolved outfit, judging only enabled, applicable aspects
(headcount, identity, outfit, props, location, expression, pose vs strict guide, framing, anatomy, stray text,
style, palette; covered faces measured from bubble/face boxes). Defaults flag headcount, identity, outfit,
stray text, covered faces. Verdict on `panels.qa`; a failed regenerate aspect re-rolls with the drawing key —
once, or ≤3 while auto re-rolls cost under `autoFixBudgetUsd` (default $2) — new art checked in turn. **Check
all panels**: page/chapter/project, ≤500, estimate first, unchecked only by default. Returned face boxes power
**Move bubbles off faces** with no image call. DeepSeek cannot read images; a vision key is required.

**Describe a reference image** returns `ImageDescription` for eleven aspects (style, character, location,
outfit, lighting, composition, mood, props, era, technique, pose), each its own prompt fragment; unseen things
go in `uncertain`, real people/source works are never identified. Entity aspects return exactly that entity
endpoint's shape; applying creates a new version, not made current (approval promotes). The library is
cross-project — reuse is free — while the run bills/access-checks against its own project.

## Bring your own artwork

An uploaded panel image fills generation's slot: `panel_art` with `metadata.panelId`, pointed to by
`activeArtworkAssetId`, `generationJobId` null. Downstream cannot tell — history, compare, supersede, trash,
reactivate, lettering, renders and exports all treat it as panel art. PNG/JPEG/WebP validated and re-encoded
(bad file: 415); activates immediately; a locked panel refuses it as it refuses generation.

## Provider batches (half price, up to 24h)

Bulk images/main text steps at half price (`batch: true`): OpenAI/Google only (400 elsewhere; mock normal).
Two-phase: a submit job chunks to the provider limit, parks jobs `submitted`; polling ingests via the ordinary
path (text replays validation/appliers/usage; schema failure = one live repair). Spend records at `:batch`
half rate; idempotency keys derive from job ids, so a crash finds the paid batch. A full queue is waited out:
refused chunks stay `queued` (`queueWait`), retrying 5/10/20 then every 30 min, budget re-checked, key
advanced, `batch_queue_full` only after 24 h. In-flight caps (`BATCH_MAX_IN_FLIGHT_IMAGE` 4, `_TEXT` 16) hold
excess, retried each poll, no deadline.

## Target runtime

`settings.targetRuntime = { minutes, wordsPerMinute (150), minShotSeconds (4), maxShotSeconds (8) }`:
narration words split across chapters by source-text proportion, into shots at mid shot length, into page
targets (shots ÷ 3.5 comic, one page/shot film/strip, cap 60). It supplies planning's page target, narration's
words-per-panel, Exports' minimum hold, and the chapter count analysis is asked for so each share fits one
plan. `GET /api/projects/:projectId/runtime` shows budgets vs planned/written and flags over-one-plan chapters.

## Production presets, templates and policies

New projects start from a preset (*YouTube recap* 30 min–3 h, *Manga chapters*, *Webtoon episodes*, *Economy
draft*) or saved template (`template:<id>`; settings merge in). **Save as template** keeps type/format/colour/
language/style/settings (≤50; no thumbnail, YouTube text, page size, story, cast or files). **Channel
profiles** sit above templates — who publishes, not what kind: image quality, reference/batch policy, target
runtime, voice/speed, pronunciation, lettering, video, thumbnail style, YouTube rules. Applying copies settings
(recording `settings.channelProfile`); nothing stays linked; re-apply diffs and copies only on confirmation,
never format/type/style. Profile logos are account assets copied into the project (hash-compared). Policies:
`referencePolicy` `all`/`main` (main skips minor characters and locations/props in <2 panels);
`batchPolicy` `interactive`/`images`/`hybrid`/`cheapest` for production runs — a step batches only if its
provider can and text is not paste mode; hand-started runs choose `batch` themselves.

## Production runs

A run calls the same routes a person would, as its starter: analyse → review → apply → references → review →
changed chapters → plan → prompts → missing artwork → changed narration → narration → synthesize → thumbnail →
YouTube text → review → render → export. The **cost plan** (same missing-only rules; chosen-model rates, half
for batches; 90-day average usage) totals now/batch spend, disk, budget left, warnings; nothing queues.
Changed chapters are never auto-redone — reviews wait for **Keep current** / **Re-plan** / **Write again**.
Gates (default on) pause after analysis/references, before render; off auto-approves newest drafts. Runs need
a cap and pause at it; batching follows `batchPolicy`; paste waits. Failed analysis/all-failed step fails the
run; partials noted, Continue reuses what was made. Synthesis ends only with no segment lacking current audio
(missing re-queued once, failed noted). Stale YouTube text/headline flagged, never regenerated. Final gate
(artwork/narration/audio complete, video present, not shorter than narration beyond drift, nothing known
broken) else `completed_with_warnings` with fix links. **Stop** cancels unstarted work; running jobs finish
ignored. One active run/project; API advances every 10 s under a lease. **Health**: *ready to publish* or
*N blocking issues*, plus stale stages/jobs/shots/comments/spend/disk. **Shot variety** (plan-only): ≥4 of one
size, ≥3 of one size+angle.

## Detail Files

- `~/workspace/custom-skills/jendral/openmanga-ai-pipeline-detail-stages-providers.md` — stage table, references, thumbnail/YouTube, BYOK/providers, Meta/Gemini. Open for kinds/versions/endpoints.
- `~/workspace/custom-skills/jendral/openmanga-ai-pipeline-detail-experts-inputs.md` — Experts, output actions, per-step input data. Open for expert or step-input rules.
- `~/workspace/custom-skills/jendral/openmanga-ai-pipeline-detail-story-style-budget.md` — bible/timeline, continuity, style/film, prompt quality, content policy, budget/queue.
- `~/workspace/custom-skills/jendral/openmanga-ai-pipeline-detail-narration-coverage.md` — narration pauses/pronunciation/QA/audio, coverage, import, languages. Open for thresholds.
- `~/workspace/custom-skills/jendral/openmanga-ai-pipeline-detail-vision-artwork.md` — vision QA aspects, image description, own artwork. Open for check/describe/upload rules.
- `~/workspace/custom-skills/jendral/openmanga-ai-pipeline-detail-batches-runtime-presets.md` — batches/full-queue waiting, target runtime, presets/templates/profiles. Open for limits/keys.
- `~/workspace/custom-skills/jendral/openmanga-ai-pipeline-detail-production-runs.md` — production runs, cost plan, reviews, final gate, stop, health, shot variety. Open for run rules.
