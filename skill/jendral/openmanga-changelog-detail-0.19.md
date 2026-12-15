# OpenManga changelog detail — 0.19

Verbatim release entries for batch resilience, security audits, usage stats, render speed, AI video. Each entry describes that release as of its date; a later release in the main changelog index may supersede it. Open this file for exact upgrade steps, migrations, settings, MCP names, limits, or fixes in this range.

## [0.19.9] — 2026-10-26

Upgrading: pull the new images and restart; no migrations, no new settings.

### Fixed

- A batch run's submit no longer starts over when one reference image upload to OpenAI fails with a temporary
  error: that upload is retried on its own. Before, a batch with many references could fail every attempt.
- OpenAI batch errors name the endpoint that failed.
- Provider retries wait at least as long as the provider's `Retry-After` asks, and a wait longer than 30 seconds is
  left to the job's own retry instead of holding the request open.
- Files uploaded to OpenAI for a batch expire after a week, so one this side lost track of is not kept forever.

## [0.19.8] — 2026-10-26

Upgrading: pull the new images and restart; no migrations, no new settings.

### Fixed

- A batch run (provider batch API) whose submit job ran out of retries on a temporary provider error, such as an
  OpenAI 503, no longer fails every panel in the batch at the next maintenance sweep. Maintenance submits the batch
  once more; only a second failure fails the panels.
- A batch submit job now retries for about 2.5 minutes before giving up, instead of about 20 seconds, so a brief
  provider outage no longer stops the run at all.
- A retry that failed partway (the database unavailable while the new job was being created) no longer leaves the
  original job marked as retried, which made it impossible to retry again.

## [0.19.7] — 2026-10-24

Upgrading: pull the new images and restart; no migrations, no new settings. An email invitation is now answered
only through its emailed link; invite by username to have it appear in the app.

### Security

Fixes from a source security audit (all found and reproduced locally with dummy accounts; none known to be exploited).

- A page, panel, speech bubble or sound effect could be pointed at another project's scene, panel or character by id.
  The other project's scene notes then showed up in the caller's prompt preview, and the caller's continuity notes in
  theirs. These ids are now checked against the project, and the planner only reads the project's own scenes.
- A copy of a series episode stayed an episode of the original series, so a collaborator's copy could publish chapters
  on the owner's public series page and receive the series library after they were removed. Copies are now
  standalone, and series pages and syncs only include the series owner's projects.
- Removing or changing a series library image from inside an episode trashed (and after 30 days deleted) the library's
  own file. It now only affects the episode's link to it.
- A video linked by someone who has not connected its channel showed the counters read with the channel owner's
  token, beyond the 30-day limit. Each link now sees only its own connection's data, and each is read its own way.
- A pasted answer to an expert chat could still draw with a project's reference images after the person left the
  project or became a viewer. It now needs current access, like sending and retrying.
- Another member's expert extraction (their private chat question and reply) was readable by everyone in the project
  through the job list and job details. It is now theirs alone, like an in-app agent's thinking.
- Work someone queued kept running after they were removed from the project, or after the project was trashed.
  The worker now checks before running and cancels it, and removing a member cancels their pending jobs.
- An agent on a connection that asks for approval could change the storage policy, the automatic consistency fixes'
  budget or the content-policy fallback through `update_project` without asking. Every owner-only setting now waits
  for approval, as the budget did.
- A connection granted only `generations:run` could apply analyses, approve references and plan chapters through a
  production run. Starting, updating or continuing a run now needs the scopes of the steps it does.
- An approval asked for at one review step of a production run could pass a later one. It is now tied to the step.
- Anyone could make a public series page render and store a new copy for each `?language=` value they sent. Only
  editions the project has are rendered now.
- Importing a large JSON export could exhaust the API's memory, because it was parsed whole only to read the title.
  The title is now read from the start of the file, and the worker caps project.json at 64 MB.
- The palette tool refuses artwork over 12 megapixels, which could otherwise stall the API for seconds.
- One account could hold every shared text or image worker slot (a custom endpoint that never answers held one for
  hours). A user now cannot take the last free slot while someone else's job waits, and a provider timeout is not
  run again after the provider's own retries.
- A password change or reset now ends every earlier reset link.
- An email invitation is redeemed only with its emailed link, not claimed in the app by whoever registered that
  address. Invite by username for an in-app invitation.
- Checking whether a series address is taken is now throttled like the public page, so unlisted addresses cannot be
  probed through it.

## [0.19.6] — 2026-10-24

Upgrading: pull the new images and restart; no migrations, no new settings. The Kokoro image is rebuilt.

### Security

- MCP TypeScript SDK 2.3.0 (server; the client used in tests too): fixes for a request that could exhaust server memory
  within the default size limit and for bearer tokens issued for another service being accepted, among others.
- Kokoro narration service: transformers 5.20.2 and torch 2.11.0, past the published code-execution and path
  traversal advisories. The service only ever loads the fixed Kokoro-82M weights, so exposure was low. Voices sound
  the same: identical durations and loudness on the same text.

## [0.19.5] — 2026-10-23

Upgrading: pull the new images and restart; no migrations, no new settings.

### Fixed

- Hardening from a CodeQL scan: parsing an AI reply's code fence, splitting narration and chapter text into
  sentences, reading a provider's policy message, trimming an expert's image prompt, and the S3 prefix and IPv6
  checks now run in linear time, so a long crafted input can't stall the server. The translated-lettering preview
  link encodes its parameters.

## [0.19.4] — 2026-10-21

Upgrading: pull the new images and restart; the migrate service applies one migration (`0054_activity_stats`). No
new settings.

### Added

- Local usage stats: which screens you spend time on and which actions you use, kept on this server only and never
  sent anywhere. Screens are recorded by route template and actions by API route pattern, never ids or content. See,
  export (CSV or JSON) and delete your own under Account, or turn recording off there; administrators get totals
  across users (with how many people used each) under Admin → Activity, for feature reviews. One migration
  (`0054_activity_stats`).

## [0.19.3] — 2026-10-20

Upgrading: pull the new images and restart; no migrations, no new settings. Bug fixes from a full audit and QA pass.

### Fixed

- Provider batches: a result that could not be stored (a storage or database hiccup) failed its job and closed the
  batch, losing a paid image. The batch now stays open and the next poll finishes it from where it stopped: the
  stored image is reused, usage is billed once, and the panel art or reference is activated.
- A cancelled export is no longer rendered when its job is picked up, and a cancel during a render can no longer be
  overwritten by the render completing. A narration line deleted mid-synthesis reports the job as failed.
- Cancelling a draw that no worker had picked up (paused or queued) now puts its panel back to planned or ready,
  from every cancel path, unless another draw of that panel is still live. Retrying a comparison draw no longer marks
  the panel as queued.
- A pasted (manual) answer sent twice, for example by a double click, is refused with 409 instead of being taken as
  the answer to the next question.
- Job and image lists no longer skip or repeat items across pages when several were created in the same millisecond.
- Moving a chapter renumbers the project's chapters 1..n, and reordering panels numbers every panel on the page, so
  no two share an order (reading order and video shot order were a toss-up). Moves and splits on one page or project
  take turns, and so do adding and deleting a panel. A page move after an unknown page is a 404.
- Applying lettering defaults, fitting faces and clearing lettering skip locked pages (a single locked page is a 409).
- Bad input gets a 4xx, not a 500: an empty update, malformed form fields on vision uploads, and a malformed video
  chapter id.
- Web: the page editor no longer loops on a refused save, keeps a page's unsaved edits when you switch pages (and
  resends them once if that save fails), and is read-only for locked pages and viewers. Number fields clamp when you
  leave them instead of on every keystroke. An autosaved field saves a change made just before you leave. Opening
  Settings no longer saves the project, and viewers see it read-only. Delete on a narration caption explains how to
  remove it instead of failing. The image description and YouTube package spinners stop when a job is waiting for a
  pasted answer. Repurpose labels are capped at 60 characters. The series publish date saves when you leave the field
  (in order with Publish now and Unpublish), and the adoptable list refreshes after adopting.

## [0.19.2] — 2026-10-17

Upgrading: pull the new images and restart. One migration runs on start through the migrate service
(`0053_fk_and_lookup_indexes`, plain indexes, seconds on a large instance). No new settings. Faster video renders
and database lookups; output is unchanged.

### Changed

- Video renders are about 4x faster per shot: each Ken Burns shot decodes its still once instead of once per frame
  (the free still-motion clip model too). A 73-shot, 12-minute chapter went from about 26 s to 6 s per shot.
- Video renders do the soundtrack during the shot encodes: it is mixed and its loudness measured while the shots
  encode, then one final pass joins the shots and applies loudness, replacing three passes after the shots. The
  loudness measure no longer decodes the video.
- A finished video export records how long each render phase took (`result.timingsMs`).
- 18 database indexes on foreign keys and per-job lookups of the large tables. A page of generations with costs went
  from 595 ms to 7 ms, and deletes (trash and render-cache sweeps) no longer scan child tables.

## [0.19.1] — 2026-10-17

Upgrading: pull the new images and restart; no migrations, no new settings. A security patch from a full audit of the
codebase. Upgrading revokes no tokens: if you suspect a stolen session, change your password afterwards, which now
also ends its agent tokens.

### Security

- A project's thumbnail art, music bed and shot clips must be its own files: a settings update checked only the
  watermark, and a project import kept the exporting instance's asset ids, so a project could render another
  project's image or clip (or name its music in a provenance record) given that asset's id. Now checked when set and
  when read; an import drops those ids, and a project made from a template no longer carries the template project's
  thumbnail, logo or music.
- A password change or reset now ends every agent token of the account (personal access tokens and OAuth access and
  refresh tokens): a token made with a stolen session outlived the password. The password, sessions and tokens
  change in one transaction, so a failed revocation leaves the old password in place.
- MCP `asset_library`: an asset of one project can no longer carry an action into another (the approval named the
  asset's project, the action ran in `projectId`).
- An approved call of an in-app agent run reaches only the run's project; approving reloaded the connection with
  access to every project.
- One private-address check for custom AI endpoints and OAuth client metadata, in every IPv6 spelling: the client
  metadata fetch let a mapped loopback written in hex (`::ffff:7f00:1`) through. Local-use NAT64
  (`64:ff9b:1::/48`) counts as private.
- Dependencies: sharp 0.35.5 (librsvg CVE-2026-96889), @modelcontextprotocol/client 2.2.0 (tests),
  source-map-js 1.2.2 (build).

### Changed

- CodeRabbit reviews pull requests into `staging` too (`.coderabbit.yaml`).

## [0.19.0] — 2026-10-14

Upgrading: pull the new images and restart. One migration runs on start through the migrate service
(`0052_ai_video`). New optional setting: `VIDEO_WORKER_CONCURRENCY` (default 2); video clips need ffmpeg on the
worker. AI video: generated clips per shot (free still motion, fal.ai and providers' own APIs on your key), long shots
in continuing parts, ads from a brief, text on screen, a music bed, and image estimates by quality.

### Added

- AI video ([AI_VIDEO](docs/AI_VIDEO.md)): a shot can play a generated video clip instead of its still and camera move.
  Panel tab → *Video clip* makes one from the shot's artwork with a video model: *Still motion*, free on every server
  (ffmpeg, no key), or a fal.ai model on your own key (Seedance 1.0 Pro Fast, Grok Imagine 1.5 Lite, Hailuo 02, Wan
  2.5, PixVerse v6, Kling 2.5 Turbo Pro, Kling 3, Veo 3.1 Fast) or a provider's own API (below), priced per second
  before it runs; *Compare with* makes a second with another model to choose from. Chapter → *Animate shots* does every shot with a price check first.
  Videos and the preview play the clips (held on the last frame when the narration is longer). Clips are
  `panel_clip` assets made on a new `video-generation` queue (`VIDEO_WORKER_CONCURRENCY`, default 2); a restarted
  worker resumes polling the same provider request instead of paying again. Usage is billed per second
  (`video_second_rate` on rate snapshots, `video_seconds` on usage) under the project and server budget caps.
  Migration `0052_ai_video`.
- Ads: Story → *Ad from a brief* writes an ad's script (scenes with what is seen, the voiceover and text on screen)
  from product, audience, message, offer, call to action, notes, length and tone, saved as a new story revision.
  *Text on screen* per shot (headline, caption or a boxed call to action) is burned into videos; Settings → Video →
  *Music bed* loops an uploaded track under the film, lowered while the narrator speaks; a clip's own sound can be
  mixed under the narration. New project presets *AI video ad, 60 s* (realistic or cartoon) and *AI video story,
  3 min (anime)*, and a *Cartoon* style.
- Video providers' own APIs besides fal.ai: Google Veo 3.1 Fast and Lite (on a Gemini key), Kling 3.0, Runway Gen-4
  Turbo, MiniMax Hailuo 02 and 2.3, and Seedance 1.5 Pro on BytePlus ModelArk (new provider kinds `kling`, `runway`,
  `minimax`, `byteplus`; their keys are saved unchecked, as none has a free check). Not yet run with real keys.
- Long shots up to 60 s: made in parts (the model's longest clip, or a chosen part length), each starting from the last
  frame of the part before with a prompt for its own seconds (what happens, what the parts before showed, keep
  everything continuous), joined into one clip. Parts are billed and kept as they land, so a failure or a restart
  resumes at the part it stopped on.
- Provenance records list each panel's video clip (provider, model, job, prompt fingerprint, parts) and the music bed
  with its licence note.

### Fixed

- Shown costs of a clip (Panel tab → Video clip) and of a model comparison run are their own job's spend: the
  query matched every job's usage (a clip showed the whole server's spend; comparison runs showed $0). Budgets were
  never affected. A clip's own words for what moves now set its camera too (no default "slow move" next to "static
  camera"): clip prompt v2.
- Image estimates follow the project's image quality and provider (measured on real runs: gpt-image-2 about $0.015
  an image at low, $0.067 at medium, about four times that at high; Gemini about $0.035 at any quality): they assumed
  low-quality OpenAI images for everything, under-pricing medium about fourfold. The production cost planner prices
  images from runs of the chosen model at that quality only (it averaged every provider and quality together). The AI
  video presets start at low image quality, like the others.
- Markdown and plain-text export files (provenance records, captions) are stored with their own extension instead of
  `.bin`. MCP `video_clips` answers with each job's id, shot, status and model rather than whole job rows.
- MCP `video_clips` (models, list, generate or compare, use, delete, animate a chapter, with `dryRun` prices) and
  `write_ad_script`; `update_panel` `video` takes the clip, clip prompt, clip sound and text on screen, and merges
  instead of replacing (a change to the camera move no longer clears other shot settings).
