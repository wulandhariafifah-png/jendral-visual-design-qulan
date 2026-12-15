# OpenManga changelog detail — 0.2-0.3

Verbatim release entries for style editing/exclusions, describe-image, text/image batching, version promotion. Each entry describes that release as of its date; a later release in the main changelog index may supersede it. Open this file for exact upgrade steps, migrations, settings, MCP names, limits, or fixes in this range.

## [0.3.0] — 2026-09-20

Upgrading: pull the new images and restart. No migration, and nothing to do per project. Panels generated after
this release can look slightly different from ones generated before it: a style's exclusions now reach the prompt
(see below), so every image template carries a new version number.

### Added

- **The art style is editable field by field.** Art direction shows an input for every line `styleSection()`
  renders — summary, lines, colour, shading, detail, faces, backgrounds, motion effects, contrast, screentones,
  lighting — plus an "Avoid" list, rather than a preset picker and one free-text box. Editing any field applies
  the result as a custom style through the definition the endpoint already accepted. A style taken from a
  described image now shows its fields too: it lives on a project-scoped preset that the preset list does not
  return, so only its one-sentence summary used to be visible while the other eleven fields silently shaped every
  prompt.
- **The panel editor says when prepared prompt text is in use.** Text written by "Prepare page prompts" outranks
  the panel's own fields in the compiled prompt — intent over the beat, plus action, expression, composition and
  lighting — and saving the spec silently discards it. Editing those fields under an active draft therefore looked
  like it did nothing. The tab now names which fields the draft supplies, notes that continuity merges rather than
  replaces, and offers to discard it.
- **Every page sets its own browser title**, so a tab says where it is: `Cast · Night Bus · OpenManga`. Film
  projects use the sidebar's wording (Shots, Shot editor), and the project name costs no extra request.
- **Exports name the chapter they cover.** Filenames lead with the chapter number —
  `Night_Bus_ch03_The_Rooftop_en_page-cut_1080p.mp4` — because chapter titles repeat across a series and a
  downloaded file has to identify itself long after the page that produced it is closed. The export history shows
  the chapter as well; it was stored all along and never displayed, so every video of a project looked alike.
  Existing exports keep their old names.
- A batch waiting on a provider's batch API reports **how many panels are parked** rather than nothing.
- Long narration lines in the video preview's shot list can be read in full by hovering them.

### Changed

- **A style's exclusions now reach the image prompt** as an `Avoid:` line. Every built-in preset fills the field
  in, and the style analyst is explicitly asked to fill it in, but no template ever read it — so "no photoreal
  rendering" was recorded and thrown away. All seven image templates bump a version because their output can
  change. References and panels are not marked stale by this: staleness is fingerprinted on descriptions, not on
  template versions.
- **Character references default to full body** instead of a portrait, in the picker and for API callers that omit
  the kind. Panels lean on height, proportions and clothing far more than on a face crop.
- The prompt inspector reports the model your own key resolves to. It showed the server's default, which is blank
  on every bring-your-own-key run — that is, on every real run.

### Fixed

- **The shots grid could rate-limit you on its own.** A film project is one shot per page, so a feature-length
  chapter renders 148 cards, and each card fetched its own page document: 148 requests per visit, a quarter of the
  per-minute budget, repeated on every revisit more than ten seconds later. Four visits in a minute was enough to
  start receiving 429s with nothing generating. The chapter payload now carries what the thumbnails draw, so the
  grid costs one request. Two related storms are gone with it: a chapter event refetched every cached page
  document at once, and the narration page refetched its document once per audio event while a chapter
  synthesised.
- **A bulk generate spanning panels with and without approved references failed to submit**, and took its panels
  with it. An OpenAI batch names a single endpoint, so requests carrying reference images cannot share a batch
  with requests that do not; the submitter enforced that but the caller never grouped by it. Because the failure
  is not retryable, the panels were left queued behind a dead submit job with nothing to move them — 143 of them
  in one case. Requests are now split by shape before being chunked.
- **A batch parked at a provider reported itself finished** — "1/139 finished" while the provider still held every
  panel — because the submitted state counted toward the total but toward no bucket. It also stopped the progress
  view refreshing, so the batch appeared to stall until the page was reloaded.
- **Every JSON repair against a reasoning model failed.** The repair call forced `temperature: 0`, which GPT-5 and
  Muse Spark reject outright with a 400, so a chapter plan that needed one repair burned all three attempts on the
  same rejection and failed. Providers now choose their own JSON default.

## [0.2.0] — 2026-09-18

Upgrading: pull the new images and restart — the `migrate` service applies this release's schema change (a
`source_image` asset type and a `submitted` job status) on start. Nothing else is required, and no existing
project needs migrating.

### Added

- **Outfit references are drawn from the approved design**: generating one requires an approved main reference and
  attaches it as the first image, so every outfit keeps the same face and build. Each outfit in the editor has its
  own generate button, marked once it has a reference.
- **Describe a reference image.** Upload a frame — from a video, a page, anything — and get back descriptions you
  can generate from: art style, character, outfit, location, lighting and palette, composition, mood, props, era
  and technique, each with its own prepared prompt, plus a free-text question of your own. The style, character
  and location results come back in exactly the shape those parts of a project already accept, so they apply in
  one click; everything else is there to copy. Available as its own **Describe** section in a project, and as a
  "from image" button inside the art-direction and character-bible editors, which fill the form you are in rather
  than creating anything. Uploaded images stay in the library as `source_image` assets, so a frame can also be
  attached as a reference to a later generation. Runs on any vision-capable key and batches at half price like
  every other text job. Past descriptions are kept with their image, inputs and result, listed across every project
  you are a member of — so a style read from one reference can be applied in another project without paying to
  read it again — and can be deleted individually along with the image they came from.
- **Text jobs batch too** — planning, story analysis, rewrites, page prompts, narration writing and the vision
  consistency check — on OpenAI and Google keys. A panel generated through a batch has its automatic consistency
  check batched as well, so a batched chapter does not quietly produce hundreds of interactive vision calls.
  Nothing about the handlers changed to make this work: the provider is swapped for one that collects the request
  on the way out and replays the batch's answer on the way back, so each handler's own validation and appliers
  run exactly as in a synchronous run. A batched answer that fails schema validation is repaired with one live
  call rather than waiting another day.
- Bulk panel generation can be sent to an image provider's **batch API**: half price, results within 24h (often
  sooner). Opt in per run — the panels wait at the provider instead of generating now, and nothing holds a worker
  slot meanwhile. OpenAI and Google keys only; DeepSeek discounts by time of day rather than through a batch
  endpoint, and Meta and OpenRouter have none. Batches are chunked to stay under the provider's binding limit
  (OpenAI's enqueued-token ceiling, configurable as `OPENAI_BATCH_MAX_ENQUEUED_TOKENS`; Gemini's payload size),
  estimated per request rather than by counting requests. Batch spend is recorded against a `:batch` model at
  half the interactive rate, so the cost dashboard separates it.

### Changed

- **Version promotion is tied to approval.** A new character/location version no longer becomes current on
  creation, and a draft cannot be made current at all — new panels pin the current version and take identity from
  approved references only, so a draft as current meant generating that character with no reference. Approving a
  version is what promotes it. A draft version can also be deleted now (never an approved one, never the last,
  never one panels were drawn against).

### Fixed

- Maintenance failed healthy long-running jobs after two hours of wall clock, whatever they were doing. A
  118-minute film export was marked "Worker stopped during export" while it was still rendering (it went on to
  finish successfully), and the phantom failed row left the single export slot occupied until the worker was
  restarted by hand. The sweep now judges liveness — the last write to the row, `STALLED_JOB_TIMEOUT_MINUTES`,
  never a job a worker still holds — and clears the queue entry of one it does fail.
- `PATCH /api/projects/:id` reset settings the caller never sent: a patch carrying one field turned a film
  project into a 1600x2400 comic. zod's `.partial()` keeps each field's `.default()`, so an omitted key parsed
  back as its default and overwrote the stored value. Same bug, same fix, in three more places — `PATCH
  /api/scenes/:id` (wiped summary, location, cast and continuity state), `PATCH /api/character-outfits/:id`
  (wiped the outfit description and demoted the default outfit) and a new SFX box's style.
- Image spend was reported as text spend: the cost split keyed on a per-image counter that is zero for rows
  written before it existed and for billed failures. It now counts billed image output tokens too.
- `GET /projects/:id/generations` capped at 50 rows with no way to page. It returns `nextCursor`, keyed on
  `(createdAt, id)` so a bulk enqueue's identical timestamps cannot hide a whole tie group.
- A chapter plan that declined to replace existing pages completed without saying so. The `job.updated` event
  now carries `applied`, and a plan reports the density it achieved (`sourceWords`, `panelsPerKWord`) plus
  `targetMissed` when it lands more than 25% off a requested page count.
