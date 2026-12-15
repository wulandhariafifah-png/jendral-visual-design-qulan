# OpenManga changelog detail — 0.4-0.6

Verbatim release entries for paste mode, vertical strips/seams, scene planning, batch checks. Each entry describes that release as of its date; a later release in the main changelog index may supersede it. Open this file for exact upgrade steps, migrations, settings, MCP names, limits, or fixes in this range.

## [0.6.0] — 2026-09-23

Upgrading: pull the new images and restart. One migration (`0013_awaiting_input`) runs automatically and only adds a
job status, so existing projects are untouched. To have the header show which commit is running, build with
`GIT_SHA=$(git rev-parse --short HEAD) docker compose build`; without it the label still shows version and build time.

### Added

- **Run the whole pipeline without any API key.** A text step can be set to *Paste it yourself — no key needed*: the
  job compiles its prompt, waits, and finishes from an answer pasted back in — from any chat you already use. The
  answer goes through the same validation and appliers as a provider's reply, so it is not a second-class input, and
  nothing is billed. A step that asks several questions (a chapter plan: the outline, then each scene) waits once per
  question and keeps every earlier answer, so a rejected paste costs only itself; the rejection shows the exact
  validation error and the prompt that answer was for. Questions about an image list the image to attach, since a
  copied prompt is only text. A waiting job can be cancelled, and a retry starts fresh.
- **You are told when a job is waiting for you**, with a link straight to it, and the queue counts how many are.
- **Every answer is documented field by field.** A waiting job shows the answer's shape as a TypeScript interface —
  each field explained, typed exactly, marked optional or required, and given an example value — above a valid
  answer to that exact question. [ANSWER_FORMATS](docs/ANSWER_FORMATS.md) carries all eight answer types with a
  complete example of each, and [WITHOUT_API_KEYS](docs/WITHOUT_API_KEYS.md) walks the whole flow. Both are held to
  the real schemas by tests: an unexplained field, a stale one, or an example that fails validation breaks the build.
- **A panel can take artwork you already have.** *Upload artwork* in the panel editor's Versions tab fills the same
  slot generation does; the upload becomes a version like any other, and can be compared, superseded or reverted.
- **Draw every location or every prop in one run.** *Generate all* on the World page's Locations and Props tabs, with
  the same dialog as a chapter's generate-all-panels: count and price first, *only those without a reference*, and
  *send as a provider batch* at half price. A reference that comes back in a batch is identical to one drawn on the
  spot, and anything already being drawn is never queued twice.
- **The header says which build is running** — `v0.6.0.20260923155759`, the version and the UTC build time — with the
  commit on hover, for the server and for the page itself. `GET /api/meta` returns the same.

### Fixed

- **A job handed back to the queue after it had already run was silently dropped.** The queue deduplicates by job id,
  so re-queueing the same job was a no-op and it sat at *queued* forever. Nothing reached it before, because a
  batched job is written unqueued and a retry creates a new job; resuming a waiting job now uses a key per attempt.
- A test that asserted a batched job had not yet been picked up failed whenever the worker won the race to pick it up.
  It now asserts what it is about — the job left the batch carrying its answer.

### Changed

- **Work lands on `staging` and is released to `master`** once confirmed, so `master` is always code that has been
  seen running. CI now also runs on every push to `staging`. See *Branches* and *Releasing* in CONTRIBUTING.

## [0.5.0] — 2026-09-22

Upgrading: pull the new images and restart. One migration (`0012_panel_seam`) runs automatically and adds a
nullable column, so existing projects are untouched and nothing needs doing per project. Comic and film projects
behave exactly as before; the new format is only offered to projects created as one.

### Added

- **A vertical strip format, beside comic and film.** A strip is one scrolling column rather than a sequence of
  pages: no gutter, no margin, one panel per page, and each panel free to be short or tall as pacing demands.
  The webtoon export already treated the panel as its unit and threw page geometry away, so what a strip was
  missing was never a layout engine — it was any notion of what happens *between* two panels. Every seam in an
  exported strip used to be the same project-wide 40px gap, which is why a strip read as a column of separate
  pictures rather than continuous art.
- **Seams are authored per panel.** A panel records how it meets the one before it: `gap` (the old behaviour),
  `butt` for continuous action, `bleed` for a hard-edged overlap, `dissolve` for a blended one, and `fade`
  through a flat colour for a scene break. Set them by hand in the editor, or let chapter planning choose —
  planning also picks each panel's height, so pacing and transitions come out of the same pass that writes the
  dialogue. A strip is planned from **page** planning rather than shot planning, so speech, captions and sound
  effects carry over: only the geometry changes.
- **A seam takes its room from the panels it joins**, rather than one number for the whole chapter. A gap is 8%
  of the shorter panel it sits between, a fade band 10%, an overlap 15% — so spacing follows the pacing instead
  of holding a fixed rhythm down a chapter whose panels vary from short beats to full-screen drops. Setting a
  seam's size by hand still overrides the ratio. Panels with no seam at all keep the project gutter, which is
  what a comic or film webtoon export stacks with, so those exports are byte-for-byte unchanged.
- **A chapter can be read as one continuous column in the app** (`/read`), stacking the same page renders the
  editor produces — so lettering is already composed in — positioned by the same arithmetic the export uses.
  What you scroll is what gets stitched; the integration test asserts the exported image's real pixel height
  equals what the reader computes for the same panels.
- **Narration progress across a whole project.** The narration editor works one chapter at a time, so a
  synthesis run spanning a project was only ever visible a chapter at a time, with no way to tell whether the
  rest had finished, stalled or failed without opening each one.
- **An account can set the narration voice new projects start with**, instead of every project defaulting to the
  same built-in voice and having to be changed by hand.
- **A vertical strip letters itself.** A strip was planned with dialogue, captions and sound effects and then drew
  none of them, because auto-placement is what turns a planned line into a balloon on the page and it is off by
  default for every format. It is now on for new strips only: a comic page is composed around its balloons and a
  planner's guess lands badly on a multi-panel layout, while a strip panel is one full-width frame with only one
  place a balloon can go. Comic and film are unchanged, and a strip's owner can still turn it off in settings.

### Fixed

- **A project's derivative files are deleted with it.** Permanent deletion removed each asset's own file and
  nothing else, but a derivative's key lives on `asset_variants`, which cascades away with the asset — so every
  thumbnail and prompt reference stayed on disk with nothing left in the database to find it by: unreachable and
  uncountable. Found while deleting 81 archived and trashed projects on a live instance, where it had left
  1.2 GB behind.
- **A bulk run is priced against the batch setting you just chose.** Ticking "send as a provider batch" priced
  the *previous* state of the checkbox, because the re-price read the value from a stale closure — so the
  estimate was always one click behind. Two things that made it worse are fixed with it: the dialog no longer
  closes on every toggle, and a figure is shown only when it matches the current setting.
- **A generation job is claimed rather than merely announced, so it can never run twice.** The runner read a
  job's status, checked every guard against what it read, and then marked the row `processing` unconditionally —
  so two runners that both saw `queued` both passed the guards and both called the provider: two charges and two
  usage rows for one job. This is the shared runner, so it affected every kind of generation, not only the batch
  replay where it was noticed (a batch poller republishes a parked job while a worker may still hold it).
  Claiming is now a compare-and-swap on the status and attempt count that were read; the runner that loses the
  race returns without spending money or an attempt. The crash-recovery path got the matching guard from the
  other side: a job found mid-run with nothing to recover is only taken over once its previous runner cannot
  still be alive, rather than immediately.
- **A batch check says what it is actually doing.** Reported as "manual poll doesn't fetch results" — it did,
  and took 72 seconds to do it, because ingesting 100 panels means downloading and storing 100 images. For that
  whole minute the toast said only "checking the provider for results", so a working poll looked idle and a
  second press returned an empty result that read as confirmation. The toast now uses the counts the endpoint
  already returns, and a batch card distinguishes not-checked-yet from checked-and-not-ready from
  downloading-now.
- **Project covers are shown taller on the dashboard**, where portrait art was being cropped to a shape no page
  in the project actually has.

### Known limits

Bleed and dissolve overlap two panels that were generated independently, so a blend is only as convincing as the
two images are continuous; art that genuinely runs off the frame is a prompt problem rather than a compositing
one. The editor shows seams as fields rather than previewing them on the canvas.

## [0.4.0] — 2026-09-20

Upgrading: pull the new images and restart. No migration, and nothing to do per project. The first maintenance
sweep after starting will fail any panels that were left stranded behind a failed batch submitter (see below), so
they show as failed and can be retried instead of sitting in the queue forever.

### Added

- **Props can be attached to a panel from the editor.** The API has always accepted them and the prompt has
  always had a PROPS section, but nothing in the app ever sent them, so a prop reached a panel only when AI
  planning put it there and could never be added or removed by hand.
- **An earlier art style can be made current again.** Setting a style always minted a new version, and older
  versions were listed but could never be selected, so comparing two looks meant retyping one from scratch.
  Restoring stands the replaced version down rather than deleting it, so it is reversible both ways.
- **A batch can be checked for results now** instead of waiting for the scheduled sweep, which is five minutes
  apart by default. The button appears on a batch whenever panels are parked with a provider. One press covers
  every outstanding batch, and presses within ten seconds of each other collapse into a single pass rather than
  stacking provider calls.

### Changed

- **A chapter is planned scene by scene rather than in one response.** A feature-length chapter did not fit: runs
  truncated at the 64k output cap on OpenAI and DeepSeek alike, and no model choice fixed it, because the cap is
  the model's. Planning now makes one small call for the scene outline and then one call per scene, each given
  the whole outline so the pages still lead into the next scene. A scene that comes back malformed is re-asked on
  its own instead of losing the chapter, and progress is logged per scene. Batched plans keep the single call on
  purpose: a batch parks the job on its first provider call, so a loop would need one 24-hour round trip per
  scene.
- **A content-policy refusal that names its category is final.** These are retried three times because the
  filter is probabilistic and a second sample usually passes — but when the provider says
  `safety_violations=[self-harm]` it is a verdict on the prompt, and it repeats identically on every attempt. A
  named category now fails the panel on the first try; an unnamed refusal keeps its retry budget as before.

### Fixed

- **Panels stranded behind a failed batch submitter sat in the queue forever.** A batched panel stays queued on
  purpose — only the submit job hands it to a provider — so when a submit job failed for good, nothing was left
  to move its panels: 143 of them went quiet in one run, and the batch read as idle rather than broken. The
  stalled-job sweep could not see them because they are queued, not processing. Maintenance now fails them with
  a reason that says to retry.
