# OpenManga changelog detail — 0.20-0.23

Verbatim release entries for idle unload, Zernio publishing, subscription providers, nginx port and security fixes, recorded-narration import. Each entry describes that release as of its date; a later release in the main changelog index may supersede it. Open this file for exact upgrade steps, migrations, settings, MCP names, limits, or fixes in this range.

## [Unreleased]

## [0.23.0] — 2026-12-05

Idle containers no longer hold their full memory. No migrations. New settings, all optional:
`WORKER_IDLE_STOP_SECONDS`, `KOKORO_IDLE_UNLOAD_SECONDS` and `WHISPER_IDLE_UNLOAD_SECONDS`; setting one to `0` keeps
that process loaded all the time, as before. Pull the new images and run `docker compose up -d`.

### Changed

- **Worker:** the container idles as a small standby process (about 21 MiB) and starts the full worker only when
  there is work: a queued, active or due job on one of its queues, a pending outbox row, an unfinished job row or a
  provider batch still out. After `WORKER_IDLE_STOP_SECONDS` (default 300) without work it stops the full worker with
  the normal graceful shutdown. The first job after an idle stretch waits about 2 s. While idle the standby keeps the
  health check green and appears in Admin → Workers as `<host>-standby`. With a split render worker (`WORKER_QUEUES`),
  each container wakes only for its own queues.
- **Kokoro:** the model loads on the first narration and unloads after `KOKORO_IDLE_UNLOAD_SECONDS` (default 600)
  idle; an idle container drops from about 4 GiB to about 40 MiB. The first narration after an idle spell takes a few
  seconds longer.
- **Whisper:** the model loads per import and unloads after `WHISPER_IDLE_UNLOAD_SECONDS` (default 300) idle; an idle
  container drops from about 1.4 GiB to about 40 MiB.

### Fixed

- **Whisper:** an import whose caller disconnected (a cancelled or failed job) could leave the service stuck, so every
  later import hung. Now the transcription stops and the next import starts at once. A model process that died
  between imports is now cleaned up before a new one starts.

## [0.22.0] — 2026-11-22

Finished videos can be published to social accounts through Zernio. No migrations and no new settings: each user
adds their own Zernio API key in the app. Pull the new images and run `docker compose up -d`.

### Added

- Publish a finished video (film or Short) to YouTube, TikTok, Instagram, Facebook, X, LinkedIn, Threads or Bluesky
  through [Zernio](https://zernio.com): add your Zernio API key under Account → AI providers, connect the accounts on
  zernio.com, then Exports → Publish on the video. Runs as a `social_publish` job; no migration.

## [0.21.0] — 2026-11-20

Text runs can now draw on a Claude or ChatGPT subscription instead of an API key. No migrations. New settings are all
optional: `CHATGPT_OAUTH_PORT`, `AGENT_LOGIN_DIR`, and the build settings `WITH_CLAUDE_CODE` / `WITH_CODEX_CLI`. Pull
the new images and run `docker compose up -d`.

### Added

- **Sign in with ChatGPT** ("ChatGPT subscription (sign in)"): each user connects their own ChatGPT plan from
  Account → AI providers, with OpenAI's agent OAuth. OpenManga then appears under ChatGPT's connected apps, where its
  usage limits are set. OpenAI only redirects to `127.0.0.1`, so either paste the address the browser lands on (it
  submits itself), or tunnel `CHATGPT_OAUTH_PORT` (default 1455) to the server's web port, wherever that listens:
  `ssh -L 1455:127.0.0.1:<port> host`. After connecting, a test prompt confirms the connection works. Tokens are
  stored encrypted and renewed under a row lock. Text and vision only: the token covers the streamed Responses API,
  not image generation.
- **Claude subscription (Claude Code):** paste the token from `claude setup-token`. It runs through the Claude Agent
  SDK with every tool off.
- **ChatGPT subscription (Codex):** uses the server's own Codex sign-in (admins only, checked on every use; sign in
  once with `docker compose exec -it worker bun run codex:login`). New setting `AGENT_LOGIN_DIR` and volume
  `agent-login`.
- **`WITH_CLAUDE_CODE` / `WITH_CODEX_CLI` build settings** (default off): the Claude Code (+~550 MB) and Codex
  (+~610 MB) CLIs are only built into the app image when their setting is on, and a provider whose CLI is missing is
  hidden. The published images are built without either, so to use those two providers, build the app image
  yourself with the setting on. See [docs/WITHOUT_API_KEYS.md](docs/WITHOUT_API_KEYS.md).

### Fixed

- A provider's cached client now changes when its key is edited or renewed; it was kept for the server's lifetime.

## [0.20.2] — 2026-11-17

Maintenance release. No migrations, no new settings; pull the new images and run `docker compose up -d`.

### Security

- **Speech-to-text service:** `requests` 2.32.3 → 2.33.0 in the whisper image (`.netrc` credential leak via crafted
  URLs; insecure temp-file reuse in `extract_zipped_paths`).

### Fixed

- **CodeQL on master** no longer fails on a C/C++ scan: the nginx include `deploy/nginx/openmanga.inc` is marked as
  Nginx in `.gitattributes`, so GitHub stops detecting the repository as containing C++.

### Changed

- CI: `docker/login-action` 4.7.0 → 4.8.0.

## [0.20.1] — 2026-11-13

Security release: fixes from an audit on 2026-11-12. No migrations, no new settings.

Upgrading: pull the new images and run `docker compose up -d`. nginx must be recreated, not only restarted: the port
published on the host (`NGINX_PORT`, default 3480) now maps to the container's port 8080 instead of 80. cloudflared
and anything else on the Docker networks keep using `http://nginx:80`.

### Security

- **Imports cannot fill the disk or hold the render queue.** An import refused because two are already pending is
  refused before its upload is written; the cleanup pass removes day-old uploads no job points at; entries the importer
  skips in a ZIP count against its size and expansion limits; and an imported image over 40 MP is skipped, as an upload
  of that size is refused.
- **Agent approvals.** On a connection that requires approval, publishing a chapter (a publish date) and turning a
  series' reader page on now wait for approval, and deleting a clip with `dryRun` no longer skips it. An
  administrator's agent connection acts with the administrator's project role only, never the admin shortcut to
  owner-level actions.
- **Expert chats** check project access on attachments (a removed member can no longer upload into the project), and
  replies keep to the project budget, the server's monthly AI ceiling and the storage cap.
- **Locked work stays locked.** Only the project owner can take a page, panel or chapter plan out of locked; speech
  bubbles and sound effects on a locked page cannot be added, edited or removed; and a retried draw never replaces a
  locked panel's artwork.
- **Sign-in.** A browser that has signed in to an account before is not held by the account-wide failed-login lockout,
  so others can no longer keep the owner signed out; guessers are capped as before. Event streams close within about
  15 seconds once their session is revoked (sign out everywhere, password change, disabled account).
- **Client IP.** nginx no longer believes `CF-Connecting-IP` on the port published on the host, where any client could
  set its own address for rate limits and the login lockout. A reverse proxy on the host now looks like one client; run
  it as a container on `openmanga_edge` pointing at `nginx:80` to have its header trusted.
- **OAuth.** A malformed `/oauth/authorize` request shows an error page instead of redirecting to the client's
  self-registered address (an open redirect).
- **Less exposed.** The project audit log shows other members' rows without their IP address or agent connection;
  provider network errors no longer quote the socket error (which, with a custom base URL, could probe internal
  addresses); and custom base URLs also refuse 192.0.0.0/24, Teredo and 6to4 addresses of private networks.

### Fixed

- The Story page's coverage check no longer stops refreshing when a check finishes within moments of starting.

## [0.20.0] — 2026-11-01

Upgrading: pull the new images and restart; no migrations. To import recordings, add `stt` to `COMPOSE_PROFILES`
(new image `openmanga-whisper`; optional `WHISPER_URL`, `WHISPER_MODEL`, `WHISPER_THREADS`).

### Added

- **Import recorded narration.** Narration voiced outside OpenManga (another TTS, a voice actor) can now be used in place
  of synthesis. *Import recording* on the Narration page takes one file for a chapter or the whole project: a new local
  Whisper service transcribes it with word timings, the words are matched to the narration's segments, and each
  segment found gets its stretch of the recording, cut at the pauses around it. Segments that could not be found keep
  their audio and are listed. One segment's take can also be uploaded on its own. Imported audio stays current until
  its text changes, whatever voice the project names, and "Synthesize all missing" leaves it alone.
  Enable it with the new `stt` compose profile (`COMPOSE_PROFILES=...,stt`); the model (~1.6 GB) downloads on first
  start, and a 30-minute recording takes about 15 minutes on 8 CPU cores.

### Fixed

- The retention tests no longer fail once their fixed date is a month old.
