# Changelog

All notable changes to OpenManga, newest first. Format based on
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/); [Semantic Versioning](https://semver.org/spec/v2.0.0.html);
published container images track tagged releases.

Condensed release index. Full original entries are preserved verbatim in the detail files at the end; open the
matching one for exact upgrade steps, security scope, MCP names, limits, or minor fixes.

## [Unreleased]

Nothing yet.

## 0.18–0.23

### [0.23.0] — 2026-12-05
Idle containers release memory; no migrations. Optional `WORKER_IDLE_STOP_SECONDS` (300),
`KOKORO_IDLE_UNLOAD_SECONDS` (600), `WHISPER_IDLE_UNLOAD_SECONDS` (300); `0` keeps a process loaded. Worker
idles as ~21 MiB standby (`<host>-standby`, health green), wakes for its queues' queued/active/due jobs,
outbox rows, unfinished jobs, or outstanding provider batches; first job waits ~2 s. Kokoro ~4 GiB → ~40 MiB
idle, Whisper ~1.4 GiB → ~40 MiB. Fixed Whisper hanging later imports after a caller disconnected.

### [0.22.0] — 2026-11-22
Publish finished film/Short via [Zernio](https://zernio.com) to YouTube, TikTok, Instagram, Facebook, X,
LinkedIn, Threads, Bluesky: per-user Zernio key under Account → AI providers, accounts connected on
zernio.com, Exports → Publish, `social_publish` job. No migrations/settings.

### [0.21.0] — 2026-11-20
Text runs on a Claude/ChatGPT subscription instead of an API key; no migrations. Optional
`CHATGPT_OAUTH_PORT` (1455), `AGENT_LOGIN_DIR`, build settings `WITH_CLAUDE_CODE`/`WITH_CODEX_CLI` (off;
published images omit both CLIs, ~550/610 MB — build your own to use them, `docs/WITHOUT_API_KEYS.md`).
ChatGPT sign-in: per-user OpenAI agent OAuth (paste `127.0.0.1` redirect or SSH-tunnel port; encrypted tokens;
text/vision only). Claude: `claude setup-token`, Agent SDK, all tools off. Codex: server sign-in, admins only,
checked per use, volume `agent-login`. Fixed cached provider clients ignoring key edits/renewals.

### [0.20.2] — 2026-11-17
Maintenance; no migrations/settings. Whisper `requests` 2.32.3 → 2.33.0 (`.netrc` leak, temp-file reuse);
CodeQL nginx-include fix; CI `docker/login-action` 4.8.0.

### [0.20.1] — 2026-11-13
Security audit fixes; no migrations/settings. **Recreate nginx, don't only restart:** host `NGINX_PORT`
(3480) now maps to container 8080, not 80; Docker peers keep `http://nginx:80`. Imports can't fill disk/hold
render queue (refuse before writing, orphan cleanup, skipped ZIP entries count, >40 MP images skipped).
Agent approval covers chapter publishing and series reader page; admin agents use project role only. Expert
chats, locked work, login lockout (known browsers exempt), session-revoked streams (~15 s), `CF-Connecting-IP`
trust (only via `openmanga_edge` container proxy), OAuth open redirect, and information exposure (audit IPs,
provider errors, custom base URLs incl. 192.0.0.0/24/Teredo/6to4) all tightened. Story coverage refresh fixed.

### [0.20.0] — 2026-11-01
Import recorded narration: local Whisper transcribes with word timings, matches segments, cuts at pauses;
unfound segments keep audio and are listed; single-take upload supported; imported audio stays current until
text changes. Enable `stt` in `COMPOSE_PROFILES` (`openmanga-whisper`; optional `WHISPER_URL/MODEL/THREADS`);
~1.6 GB model on first start, 30 min audio ≈ 15 min on 8 cores. No migrations.

### [0.19.9] · [0.19.8] — 2026-10-26
Provider-batch resilience; no migrations/settings. Failed OpenAI reference uploads retry alone; errors name
the endpoint; `Retry-After` honoured (>30 s defers to job retry); batch files expire in a week. Exhausted
batch submits get one maintenance resubmit before panels fail; submit retries ~2.5 min; partway-failed
retries stay retryable.

### [0.19.7] — 2026-10-24
Source-audit security fixes (none known exploited); no migrations/settings. **Email invitations redeem only
via the emailed link** (invite by username for in-app). Cross-project ids checked; series copies standalone,
series pages/syncs owner-only; library-image removal no longer trashes library files; video counters, expert
draws/extractions, queued work, agent approvals/scopes confined to current access and approved step; public
series rendering, JSON import (64 MB `project.json` cap), palette (12 MP), worker slots, reset links, and
series-address probing bounded (detail file).

### [0.19.6] — 2026-10-24 · [0.19.5] — 2026-10-23
No migrations/settings. MCP SDK 2.3.0 (memory, foreign bearer tokens); Kokoro transformers 5.20.2/torch
2.11.0 past code-execution/path-traversal advisories (fixed Kokoro-82M only, voices unchanged). CodeQL:
several parsers/checks made linear-time; lettering-preview link encoded.

### [0.19.4] — 2026-10-21
Local-only usage stats (route templates/patterns, never ids/content): user view/export CSV-JSON/delete/opt
out under Account; admin totals under Admin → Activity. Migration `0054_activity_stats`.

### [0.19.3] — 2026-10-20
Audit/QA bug fixes; no migrations/settings. Batches survive storage/DB hiccups without losing paid images or
double-billing; cancel paths, duplicate pasted answers (409), pagination, unique renumbering with serialised
moves, locked-page lettering skips, 4xx for bad input, and page-editor/settings/narration/repurpose/series
web fixes.

### [0.19.2] — 2026-10-17
Migration `0053_fk_and_lookup_indexes` (18 indexes; generations page 595 → 7 ms). Video renders ~4x faster per
shot (decode still once; 73-shot/12-min chapter ~26 → 6 s/shot), soundtrack mixed/measured during encodes,
exports record `result.timingsMs`. Output unchanged.

### [0.19.1] — 2026-10-17
Security audit patch; no migrations/settings; no tokens revoked on upgrade (password change now ends agent
tokens — do it if a session may be stolen). Thumbnail/music/clip assets must be the project's own (imports/
templates drop foreign ids); password change/reset ends agent tokens atomically; MCP/agent calls stay in
project; private-address check covers all IPv6 spellings incl. hex-mapped loopback, NAT64 `64:ff9b:1::/48`;
sharp 0.35.5, @modelcontextprotocol/client 2.2.0, source-map-js 1.2.2.

### [0.19.0] — 2026-10-14
AI video; migration `0052_ai_video`; `VIDEO_WORKER_CONCURRENCY` (2); ffmpeg needed. Shots can play generated
clips: free *Still motion*, fal.ai models on user key (Seedance 1.0 Pro Fast, Grok Imagine 1.5 Lite, Hailuo
02, Wan 2.5, PixVerse v6, Kling 2.5 Turbo Pro/3, Veo 3.1 Fast), or direct APIs (Veo 3.1 Fast/Lite, Kling 3.0,
Runway Gen-4 Turbo, Hailuo 02/2.3, Seedance 1.5 Pro/BytePlus; kinds `kling/runway/minimax/byteplus`, keys
unchecked, untested with real keys). Per-second pricing/billing under caps, `video-generation` queue resumes
polling after restart, *Compare with*, *Animate shots*, long shots to 60 s in continuing parts resuming at
failure. Ad-from-brief, text on screen, music bed, clip sound, ad/story presets, *Cartoon* style, clip/music
provenance. Fixed clip cost display, quality-aware image estimates (gpt-image-2 ~$0.015/$0.067/~4x;
Gemini ~$0.035), export extensions, MCP `video_clips`/`write_ad_script`.

### [0.18.0] — 2026-10-12
Migrations `0040`–`0051`; optional `WORKER_CAPABILITIES`, `REGISTER_LIMIT_PER_HOUR` (10). Panel alt text +
Accessibility health (WCAG 4.5:1); export provenance records; workers by capability (`gpu/comfyui/-ffmpeg`,
30 s check-ins); per-project storage policies/caps; asset library (tags, collections, unused/duplicates,
similarity, bulk); public series reader `/s/<address>` (scheduled chapters, RTL, translations, RSS); export
targets (YouTube/Shorts/TikTok/Reels/carousel/WEBTOON/Tapas/KDP/PDF) pre/post-checked; hook variants; native
9:16 projects at 1080×1920; edit video in words; chapter title cards; prompt lab; translated lettering; model
comparison (2–4, pick wins); near-duplicate finder; comic effect layers (≤6); image tools (upscale, line
art, palette, masked edits, outpaint); reference board; coverage sheet (9 setups); directing controls;
location states; why-is-this-stale; story-source tracing; story timeline. Fixed silent-video loudness
breaking renders.

## 0.11–0.17

### [0.17.0] — 2026-10-09
Migration `0039_page_edge`. Page borders, one border for all panels, reusable custom page layouts (RTL
mirrored), polygon panel shapes, page/panel edges (wavy/torn/rough/brush/burnt). Editor drag/resize fixes.

### [0.16.1] — 2026-10-08
Security fixes for 0.16.0 (upgrade if agent/series/YouTube stats are multi-user); no migrations/settings.
Agent thinking private; series library visibility by use; guest replies show display name; YouTube counters
only via own connection/caller/instance key, 60 Google calls/10 min/user, removed members cut off,
disconnect/revocation corrected.

### [0.16.0] — 2026-10-08
Migrations `0035`–`0038`; optional `GOOGLE_OAUTH_CLIENT_ID/SECRET`, `YOUTUBE_API_KEY` (else no YouTube
connect; `docs/DEPLOYMENT.md`); Kokoro pinned rebuild; reload tabs. In-app project agent (approved plan, MCP
tools/scopes/approvals, ≤25 steps/budget, paste mode); series + shared libraries + channel profiles
(`docs/SERIES.md`); YouTube stats (read-only OAuth, 48-hour curves, Analytics/Reporting, hourly snapshots,
30-day retention, `stats:read`, mock Google); comments with pins/video moments/assignment/guest threads;
layered PSD/package exports; visual checks (identity…palette, ≤3 re-rolls within budget); production cost
planner; server storage policy; print workflow (`docs/PRINT.md`, wraparound cover, preflight, soft proofs);
preview subtitles (default on, C toggles); Shorts hook lines. Fixed Kokoro transformers-5 build break.

### [0.15.0] — 2026-10-05
Migration `0034_comment_agent_source`; reload tabs. MCP agent comments (`resolve_comment`, hand/MCP
attribution); thumbnail headline variants in YouTube package; shot-variety check; narration audio check +
EBU R128 Loudness + *New take*; burned-in Shorts captions, 3 styles (not ja/ko/zh/hi/th — no font). Panel
deep-link and Repurpose long-project fixes.

### [0.14.0] — 2026-10-04
Migrations `0028`–`0033` (fingerprints backfilled); reload tabs. Story bible + continuity check (text only);
Health page; production final-output gate (`completed_with_warnings`); pronunciation dictionary; story
coverage check; narration QA + fix-only-flagged diffs; channel profiles; 4 Playwright specs. YouTube package
follows channel rules; stopping a run cancels unstarted jobs; stale plan/narration keep-or-redo review;
multi-process run leases; failed runs no longer plain `completed`; audio step verified.

### [0.13.0] — 2026-10-03
Migrations `0021`–`0027`; reload tabs; new `docker-compose.yml` (nginx template/`ASSET_CSP_ORIGIN`, worker
heartbeat in `/tmp`). Rate limits 2000/min user, 750 MCP, `RATE_LIMIT_ANON_PER_MINUTE` 300. Optional
`WORKER_QUEUES`, `RENDER_WORKER_CONCURRENCY`, `BATCH_MAX_IN_FLIGHT_IMAGE/TEXT`, `INSTANCE_BUDGET_USD_MONTHLY`,
`STORAGE_DRIVER/S3_*` (local default). Repurpose (hook lines added 0.16.0), Timing pass, layout guides
(sketch/pose text/describe; 1024 px lossless, strict outranks written pose), safe story re-analysis, project
members, production MCP tools, panel comments, incremental rendering + **Update production**, 16:9/9:16/1:1
video + Shorts (can be 15 s; length default 3 min, ≤10, warn >3), streaming PDF/webtoon/CBZ/EPUB + ZIP64, whole-project
exports, server budget ceiling (`402 instance_budget_exceeded`), expert output actions, agent cleanup,
render queue, per-shot settings, S3 storage (signed URLs 900 s; supersedes 0.1.0 local-only), video branding.
Only owners delete panels; batches capped per key/model (4 image/16 text); declined scopes not re-asked;
reader pages cached. Guess caps and shared-project role tightening.

### [0.12.0] — 2026-09-30
No migrations; reload tabs. "Text now, images in batches"; reader-link video preview; job pagination
(`offset`/`total`). Fixed batching non-batch providers, batched character refs never submitted, batch
labels/progress.

### [0.11.0] — 2026-09-29
Migration `0020_production_runs`; reload tabs. Production runs story→video with review pauses/budget;
target runtime; presets/templates (reference/batch policies); generate-all character refs; check-all-panels;
storyboard; YouTube package; partial renders; continuous scroll cut. Picker/menu, page-selection, and
container-settings fixes.

## 0.1–0.10

### [0.10.0] — 2026-09-28
Migration `0019_share_links`; reload tabs. Reader links; 16:9 thumbnails with composited headline
(1280×720); KDP PDF, CBZ/ComicInfo, fixed-layout EPUB; move bubbles off faces; Play chapter, prev/next;
generate-all locations/props by kind. Phone layout and editor grouping. Realistic-in-B&W and trashed
`get_image` fixes.

### [0.9.9] · [0.9.8] · [0.9.7] — 2026-09-27/28
No migrations; reload tabs. Deleted images leave history (restore while trashed); trashing cast/world trashes
its references, restore returns exactly those; trashed images only in trash views. Realistic style (full
colour). Project disk use; immediate export/narration-audio deletion with running-work protection.

### [0.9.6] · [0.9.5] · [0.9.4] — 2026-09-26/27
No migrations; reload tabs. Preview narration continues in background tabs; near-full-screen preview (95%,
F, click play/pause). Update floods fixed (changed lists only, ≤1 reload/2 s; polling 15 s jobs, 10 s
narration).

### [0.9.3] · [0.9.2] · [0.9.1] — 2026-09-25
No migrations. MCP `get_image` returns pictures (384/1024/2048 px). Fixed Claude MCP `jwt-bearer` refusal,
expert live-reply truncation, narration rewritten mid-synthesis, narration reload floods (1 per 1.5 s).

### [0.9.0] — 2026-09-24
Migrations `0017_mcp`, `0018_mcp_claims`; new nginx (`/mcp`, `/oauth/`, `/.well-known/oauth-*`); endpoint
`<origin>/mcp`, `MCP_*` in `.env.example`/`docs/MCP.md`. MCP agents: 70 tools under app checks, ChatGPT OAuth
consent, personal tokens shown once, approvals, paste mode, Agent access/audit; provider keys never shared.

### [0.8.0] — 2026-09-24
Migration `0016_experts`; new nginx for streamed replies. Ten built-in + custom experts, kept chats with own
prompt copy, project context, image in/out in project style, streamed safe Markdown, paste mode, usage
tracking.

### [0.7.0] — 2026-09-24
Migrations `0014_outfit_assignments`, `0015_planned_lettering` (old chapters need re-plan for kept dialogue).
Panel outfit switching (from-here/only-this, planner `outfitScope`), location panoramas/sheets, prop
turnarounds, *Letter from plan*, richer planner/narration context, scene state carry-over, prompt versions
(`page-planning` v6, `panel-prompts` v4, `narration` v5). Fixed outfit refs without character, id-vs-name
prompts, panel-check wardrobe, stale docs.

### [0.6.0] — 2026-09-23
Migration `0013_awaiting_input`; optional `GIT_SHA`. Paste mode: full text pipeline without API key, validated
like provider replies, per-question waits, notifications, schema-tested answer formats
(`docs/ANSWER_FORMATS.md`, `docs/WITHOUT_API_KEYS.md`). Upload panel artwork; generate-all locations/props;
header version/build (`GET /api/meta`). Re-queued-job deduplication fixed. `staging` → `master` releases.

### [0.5.0] — 2026-09-22
Migration `0012_panel_seam`; comic/film unchanged. Vertical strips with per-panel seams
`gap/butt/bleed/dissolve/fade` sized from joined panels (8%/10%/15%; manual override; no-seam keeps gutter,
comic/film webtoon byte-identical), planned heights, `/read` column matching export, auto-lettering for new
strips. Project narration progress; account default voice. Fixed orphaned derivatives (1.2 GB found),
batch-price lag, double-running jobs (compare-and-swap claim), batch reporting, cover cropping. Limits:
blends only as continuous as panels; seams not previewed on canvas.

### [0.4.0] — 2026-09-20
No migration; maintenance fails batch-stranded panels for retry. Props attachable in editor; reversible style
restore; check batches now (10 s press collapse). Scene-by-scene chapter planning (batched keeps single
call); named content-policy refusals are final.

### [0.3.0] — 2026-09-20
No migration; style exclusions now reach prompts, so panels may differ. Field-by-field style editing incl.
"Avoid"; prepared-prompt notice/discard; page titles; chapter-led export names; parked-batch counts.
`Avoid:` line in all 7 image templates; character refs default full body. Fixed request storms, mixed-shape
batches stranding 143 panels, parked-batch status, JSON-repair `temperature: 0` rejections.

### [0.2.0] — 2026-09-18
Migration: `source_image` type, `submitted` status. Outfit refs from approved design; describe-image into
applyable results kept across projects; text-job batching (OpenAI/Google, live repair); half-price image
batches chunked under provider limits, `:batch` pricing. Approval promotes versions; drafts can't be current.
Fixed long-job maintenance kills, `PATCH` resetting unsent fields, spend split, generations cursor
pagination, silent plan declines.

### [0.1.1] — 2026-09-17
Fixed >64 MB import 502→413, multi-project archive silence, key hand-picking requirement, off-screen picker,
per-line voice provider, manual check provider, wizard model picker/unkeyed-check warning.

### [0.1.0] — 2026-09-17
First public release (whole initial state): wizard (comic/16:9 film), story revisions/analysis, versioned
cast/world/references, chapter planning, Konva editor, queued generation (SSE, cost/latency), BYOK budgets/
readiness, Kokoro/OpenAI narration, PNG/JPG/PDF/webtoon/audio/JSON/ZIP + Ken Burns video/SRT, film mode,
JSON import, consistency check, cost dashboard, preflight, admin, unpriced-spend visibility, streamed import
limits (`IMPORT_MAX_*`; 1.66 GB in ~130 MB; match nginx `client_max_body_size`), sample seeding `--sha256`,
`AI_MOCK_MODE`. Server-held keys removed (BYOK only); new projects $5 cap (asks, not refuses); local-disk
assets only then (S3 in 0.13.0). Round-trip, double-call/job/plan, film page-cut, dead-air (breath
400→150 ms), wrapper-ZIP, zero-byte entry, and no-server-key sign-in fixes.

## Detail Files

Open with `muse.read` when exact detail for that range is needed:

- `~/workspace/custom-skills/jendral/openmanga-changelog-detail-0.20-0.23.md` — 0.20-0.23 entries: idle unload, Zernio, subscriptions, nginx/security, narration import.
- `~/workspace/custom-skills/jendral/openmanga-changelog-detail-0.19.md` — 0.19 entries: batch resilience, security audits, usage stats, render speed, AI video.
- `~/workspace/custom-skills/jendral/openmanga-changelog-detail-0.18.md` — 0.18 entries: accessibility, provenance, assets, series reader, exports, prompt lab, timeline.
- `~/workspace/custom-skills/jendral/openmanga-changelog-detail-0.15-0.17.md` — 0.15-0.17 entries: shapes/layouts, agent, series, YouTube stats, comments, print, captions.
- `~/workspace/custom-skills/jendral/openmanga-changelog-detail-0.14.md` — 0.14 entries: story bible, continuity, health, pronunciation, coverage, narration QA, channel profiles.
- `~/workspace/custom-skills/jendral/openmanga-changelog-detail-0.13.md` — 0.13 entries: repurpose, timing, layout guides, members, comments, incremental rendering, S3, branding, rate limits.
- `~/workspace/custom-skills/jendral/openmanga-changelog-detail-0.11-0.12.md` — 0.11-0.12 entries: batch spend option, reader video preview, production runs, runtime, presets, storyboard, YouTube package.
- `~/workspace/custom-skills/jendral/openmanga-changelog-detail-0.7-0.10.md` — 0.7-0.10 entries: reader links, exports, trash rules, preview, MCP, experts, outfits.
- `~/workspace/custom-skills/jendral/openmanga-changelog-detail-0.4-0.6.md` — 0.4-0.6 entries: paste mode, vertical strips/seams, scene planning, batch checks.
- `~/workspace/custom-skills/jendral/openmanga-changelog-detail-0.2-0.3.md` — 0.2-0.3 entries: style editing/exclusions, describe-image, text/image batching, version promotion.
- `~/workspace/custom-skills/jendral/openmanga-changelog-detail-0.1.md` — 0.1 entries: first public release and its fixes.
