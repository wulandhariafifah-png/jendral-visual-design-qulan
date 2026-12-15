# OpenManga AI pipeline detail — production runs, health and shot variety

Production runs with cost plan, changed-chapter reviews, gates, failures, final-output gate and stop behaviour, plus project health and shot variety. Open this for any production-run, health or repeated-shot rule. Code paths are relative to `upstream/pr0h0__OpenManga/`. Overview: `upstream/pr0h0__OpenManga/docs/AI_PIPELINE.md`.


## Production runs

`POST /api/projects/:projectId/production-runs` (the **Production run** card on the project overview) runs the
whole pipeline as a list of steps, stored in `production_runs` (migration `0020`), each calling the same API route a
person would, as the user who started it (`apps/api/src/lib/production.ts`):

analyse → review → apply → references (characters, locations, props) → review → changed chapters → plan every
chapter → prepare panel prompts → generate missing artwork → changed narration → write narration → synthesize narration → video thumbnail → YouTube package text
→ review → render the video → YouTube package export.

**Cost plan.** `POST /api/projects/:projectId/production-runs/estimate` (same body as starting a run; MCP
`estimate_production_run`; shown in the *Produce* and *Update production* dialogs as the options and models change)
says what that run would still do and cost before it spends anything (`apps/api/src/lib/cost-plan.ts`). It follows the
run's own "only what is missing" rules: per chapter, a plan if it has no pages, prompts for pages with a panel still
to draw and no prepared prompt, panels without artwork (and, for an update, artwork whose spec was saved after it was
drawn: the same `staleArt` the art step redraws), narration if it has no lines, and narration audio (the run voices
with the local voice, so time and disk, no spend); for the project, the analysis until there are chapters, missing
references (counted by the bulk route's own `confirm: false` estimate), the thumbnail and the YouTube text. Each unit
is priced with the chosen models' rates (half for a batch, `batchModel`) and this server's average usage per job of
that kind over the last 90 days from `ai_usage`, or the built-in `DEFAULT_UNIT_USAGE` until there is any (`fromHistory`
lists the kinds priced from history). A chapter not planned yet is estimated (`estimated`), from the target runtime's
shots per chapter or the average size of chapters already planned on this server, and so is the cast before the
analysis. The plan totals what runs now and what waits in a half-price provider batch, the disk the new artwork
(measured from recent artwork and its derivatives) and narration (24 kHz WAV) will take, and the budget left, with a
warning when the total passes the cap (the run would pause there) or a model has no known price. A text model in
paste mode is free. Nothing is queued.

- **Reuse.** Every step does only what is missing: analysis is skipped once the project has chapters, references
  and artwork are drawn only where missing, only unplanned chapters are planned, narration is written only for
  chapters without lines, and the thumbnail and YouTube text are skipped when they exist.
- **Changed chapters.** Each chapter records a fingerprint of what its plan was made from (its text, as the planner
  reads it) and of what its narration was written from (its panels, beats and dialogue). A chapter with pages whose
  text changed since, or with narration whose panels changed since, is out of date (the plan and narration stages of
  *What is out of date* count it), but a run **never redoes it on its own**: re-planning replaces pages and artwork.
  The *changed chapters* review (before planning) and *changed narration* review (before writing narration) wait with
  the list, and for each chapter the person chooses **Keep current** (`POST /api/chapters/:id/keep`, which records
  the current fingerprint) or **Re-plan** / **Write again** (the ordinary chapter-plan or narration route with
  `replace: true`; the confirmation says how many pages, panels, drawn panels or lines it replaces). The run waits
  for those jobs before it carries on; undecided chapters keep what they have. Both reviews are skipped when nothing
  changed, whatever `reviewGates` says. The Story page lists the same chapters with the same choice after a revised
  story is applied.
- **Options.** `reviewGates` (default on) pauses the run as `waiting` after the analysis, after the references and
  before the render, until **Continue** (`POST /api/production-runs/:id/continue`). With gates off, the newest draft
  reference of each subject without an approved one is approved automatically. `preparePrompts` and `render` default
  on; `youtube` defaults on for film projects. `ai.text` and `ai.image` are the run's provider choices.
- **Budget.** A run spends without asking at each step, so it is refused unless the project has a budget cap, and a
  `budget_exceeded` refusal pauses it; raising the cap and continuing picks up at the same step.
- **Batching** follows `settings.batchPolicy`; a step waits for its batch like any other job. With paste mode as
  the text choice a text step waits for its answers the same way (see
  [WITHOUT_API_KEYS](upstream/pr0h0__OpenManga/docs/WITHOUT_API_KEYS.md#production-runs)).
- **Failures.** A failed analysis, or a step whose jobs all failed, fails the run; elsewhere a partial failure is
  noted on the step and the run carries on. Continue retries the failed step, reusing whatever it already made. A
  failed render or YouTube package export is noted the same way (the package is skipped when the video did not
  render).
- **Audio is verified.** The synthesis step is done only when no narration job is queued or running *and* no
  segment lacks current audio (the audio stage's definition: no audio, or audio of other text, voice or speed).
  Segments it never queued (a refused or capped chapter request) are queued once more, through
  `POST /api/chapters/:id/narration/synthesize` with `segmentIds`; segments whose synthesis failed are not retried
  in a loop but noted on the step and listed in the run's warnings.
- **YouTube text and thumbnail headline.** *What is out of date* also flags (as `publishing`, not as stages) the
  YouTube text when the project title or the chapter list changed after it was written, or the whole-project video
  was rendered again after the YouTube package was exported (its chapter timestamps come from the video), and the
  thumbnail headline when the project title changed after it was set. What they were made from is recorded in
  `settings.publishingSources` by the writer, the thumbnail job and a headline edit. An update never regenerates them:
  it finishes with the note "YouTube text may be out of date" / "thumbnail headline may be out of date", and the run
  card offers **Regenerate** (the YouTube package route, or the headline set to the current title) and **Keep
  current** (`POST /api/projects/:projectId/keep-current`).
- **Completed with warnings (the final-output gate).** Before a run reports success it checks the output: every
  panel has artwork, every chapter with panels is narrated, every segment has current audio (the audio stage's
  definition), when the run renders the whole-project video exists and is not shorter than its narration (the voiced
  segments end to end) by more than the render's own drift tolerance (`videoDriftToleranceMs`), and nothing is known
  to be broken: failed jobs it queued that nobody retried, failed exports, panels flagged for review, panels whose
  artwork failed a visual check. Anything found finishes the run as `completed_with_warnings` instead of `completed`,
  with a `warnings` summary. The run card shows "Finished with N unresolved
  items", each linking to where it is fixed (Generation, the storyboard on its *No artwork* or *Needs review* filter,
  Narration, Exports), with **Retry failed** (the usual `POST /api/generations/:id/retry` for each listed job),
  **Review** and, when the video failed, **Render anyway**. A finished run cannot be continued.
- **Stop** (`POST /api/production-runs/:id/cancel`) ends the run and, by default, cancels what it queued that has
  not started, through the usual cancel paths: its generation jobs that are queued, waiting in a provider batch,
  paused at the budget or waiting for a pasted answer; narration audio still queued from the batches the audio step
  started (`audioBatchIds` on the step); and its export if it has not finished. Jobs already running at a provider
  finish, and the stopped run acts on nothing they return. `{ "jobs": false }` stops the run only. An active run's
  `pendingJobs` says how many jobs stopping it would cancel; the card's Stop dialog shows it.

**Project health** (`GET /api/projects/:projectId/health`, the **Health** page and the overview's Health card, MCP
`get_project_health`) puts it all in one report: a verdict (*ready to publish*, or *N blocking issues*) and items,
each with a severity and a link to where it is fixed. Blocking: export readiness (panels without artwork, chapters
without or with patchy narration, segments without audio, superseded versions), a missing or out-of-date
whole-project video, panels that failed a visual check. Worth knowing: every stale stage and changed chapter, the
YouTube text and thumbnail headline, jobs still running and failed ones not retried, runs of panels repeating the same
shot, open comment threads. It also shows spend against the budget and disk use.

**Shot variety** (`GET /api/projects/:projectId/shot-variety`, MCP `get_project_checks check=shot_variety`, the
storyboard's *Repeated shot* filter): `repeatedShots` (`packages/domain/src/shot-variety.ts`) walks a chapter's panels
in reading order and reports runs of one shot size four or more panels long, or of one size and angle (no angle reads
as eye level) three or more long, as *framing* runs. It reads the plan only, so it costs nothing and can run before
any art is drawn; change a flagged panel's shot type or camera angle in the page editor or with `PATCH
/api/panels/:id`. A chapter of new blank pages is all medium eye-level shots, so it shows up until it is planned.

The API process advances running runs every 10 seconds; one project has at most one active run. A pass holds a
lease on the run's row (`lease_owner`, `lease_until`), so two API processes never advance the same run at once, and an
expired lease (its holder died) is taken over.
