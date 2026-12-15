# OpenManga changelog detail — 0.15-0.17

Verbatim release entries for panel shapes/layouts, in-app agent, series, YouTube stats, comments, print, agent comments, Shorts captions. Each entry describes that release as of its date; a later release in the main changelog index may supersede it. Open this file for exact upgrade steps, migrations, settings, MCP names, limits, or fixes in this range.

## [0.17.0] — 2026-10-09

Upgrading: pull the new images and restart. One migration runs on start through the migrate service
(`0039_page_edge`). No new settings. Panel shapes, page and panel edges, page borders and custom page layouts for the
page editor, plus editor fixes for dragging and resizing.

### Added

- Borders for a whole page (page editor → Page tab → *Borders*): this page's own edge, over the project's (migration
  `0039_page_edge`), and one border style set on every panel of the page at once.
- Custom page layouts: *Save as layout* on a page (page editor → Page tab) keeps its panels' frames, shapes and
  borders as one of your layouts, for any of your projects (`/api/layouts`). A project picks the ones it uses
  (settings → *Page layouts*): planning a chapter gives each new page one with its number of panels, in turn, instead
  of a built-in template, and *Apply layouts* re-lays a chapter's pages (or *Re-lay every page* the whole project's)
  the same way, keeping their art and text. A page can also switch to any saved layout from the Page tab, and delete one there (its ✕). Layouts are
  mirrored for right-to-left books. MCP `manage_layouts`; `manage_page set_layout` takes `custom:<id>`.
- Panel shapes: a panel can have a polygon outline instead of a rectangle. In the page editor, *Edit shape* on the
  Panel tab shows a handle on every point (drag it, double-click to remove it) and a dashed circle on every edge (click
  to add a point there), for slanted gutters, pointed tops and two panels sliding into each other. The art is cut to
  the outline and the border follows it in page renders, PDFs and the PSD and layered exports (a webtoon strip
  re-flows each panel to full width, so it shows the whole art); *Reset to rectangle* undoes it.
- Page and panel edges (project settings → *Page and panel edges*): wavy, torn paper, rough cut, brush stroke or
  burnt edges, with a depth, for every page's outline and as the default for panel borders; a panel can pick its own
  on its Panel tab (*Border*). The art is cut to the edge and the edge drawn along it, the same way every time.
  Page images and PDFs draw a page edge on paper white; videos cut the page out along it, so the blurred backdrop
  shows around it (`?cutout=1` on page images does the same for the video preview). Stored in `settings.edges` and
  on the panel's frame (no migration). Stored as optional `points` on the panel's frame (no migration).

### Fixed

- Page editor: dragging a panel, bubble or sound effect against the page edge no longer snaps it back on release:
  it stops at the edge while you drag. Resize anchors, panel shape points and the bubble tail handle are bigger and
  keep one size on screen at any zoom, with a wider grab area. *Move / zoom image* has a zoom slider and says why an
  image at 100% only moves along the side that overflows.

## [0.16.1] — 2026-10-08

Upgrading: pull the new images and restart. No migrations and no new settings. Security fixes for features added in
0.16.0; upgrade if you use the in-app agent, series or YouTube stats with more than one user.

### Security

- In-app agent: the thinking steps of a run (its plan, tool calls and what they returned) were readable by every
  member of the project through the job pages, though runs are private to whoever started them. They now are too;
  the project's job list still shows the steps' cost, without their content.
- Series: a library's images are visible to members of an episode only when that episode uses them as references,
  not every file of the library.
- Reader links with comments: a member's reply shows their display name to guests, never their username.
- YouTube stats:
  - Without an API key, reading a video's counters could fall back to any other user's connected channel token,
    which shows that user's private videos. Counters are now read only with the link's own connection, the
    caller's channel or the instance's API key.
  - Routes that call Google are limited to 60 calls per 10 minutes per user, so one person cannot spend the
    instance's daily quota. Live counters are cached even when a video came back missing.
  - A member removed from a project no longer feeds it their channel's analytics and reach, and reconnecting the
    channel does not attach it to projects they left.
  - Disconnecting keeps the channel when Google cannot be reached to revoke the grant, so it can be retried. A grant
    Google refused has its tokens deleted.

## [0.16.0] — 2026-10-08

Upgrading: pull the new images and restart. Four migrations run on start through the migrate service:
`0035_better_comments` (pins, video moments, assignees, guest comments on reader links), `0036_agent_runs` (the
in-app agent), `0037_series` (series, and the link columns on characters, places, props, styles and bible facts) and
`0038_youtube_stats` (YouTube channels, linked videos, reach rows and counter snapshots). Nothing existing is changed.
New optional settings: `GOOGLE_OAUTH_CLIENT_ID`, `GOOGLE_OAUTH_CLIENT_SECRET` and `YOUTUBE_API_KEY` for YouTube stats
(setup in docs/DEPLOYMENT.md); without them channels cannot be connected and everything else works as before. The
Kokoro image is rebuilt with pinned dependencies. Reload open tabs to get the new web app.

### Added

- In-app project agent (project → Agent): give it a goal and an optional budget; it writes a plan to approve or send
  back, then works one tool call at a time through the same MCP tools, scopes and approvals as a connected agent, as
  your In-app agent connection held to that project. Steps that spend or change wait for approval on the page or in
  Agent access; every call and its result is shown. It stops at 25 steps or its budget, and runs in paste mode too.
- Series and shared libraries (top bar → Series): episodes that share one library of cast, places, props, style and
  story bible, edited as a project of its own, and a channel profile. Episodes follow the library through a sync
  that adds new entries, versions changed ones and points at the same reference images (no copies); the dashboard
  shows each episode's progress, spend, exports, open comments and how far it is behind. Add an episode, adopt a
  project (its same-named cast becomes linked), split a long story into episodes at its chapter headings, and find
  every appearance of a library character across the series. MCP `list_series`, `get_series`, `manage_series`.
  See docs/SERIES.md.
- YouTube stats per project. Connect YouTube channels (each its own read-only OAuth connection, `youtube.readonly` and
  `yt-analytics.readonly`, with the instance's own Google OAuth client: `GOOGLE_OAUTH_CLIENT_ID`,
  `GOOGLE_OAUTH_CLIENT_SECRET`, optional `YOUTUBE_API_KEY`; setup in docs/DEPLOYMENT.md) and link a project's
  published film and Shorts from a channel's uploads or by pasting any YouTube link form, each naming the export or
  Short it came from. The new **YouTube stats** page shows totals across videos and channels, film against Shorts, the
  first-48-hours curve of each release, and per video a daily chart from the Analytics API (queried when opened,
  15-minute cache) with traffic source, country, device and Shorts-or-long-form splits, the live counter for the days
  Analytics has not reached, and thumbnail impressions and CTR from Reporting API reach reports (jobs created on
  connect, daily reports reduced to the rows of linked videos). An hourly worker pass snapshots public counters
  (hourly for a video's first 48 hours, then daily for channels not connected) and applies retention under YouTube's
  developer policies (unauthorized statistics kept 30 days; a channel's data deleted when it disconnects, its grant is
  revoked, or its authorization is not re-confirmed for 30 days; see docs/SECURITY.md). Channel tokens are encrypted
  and rotated with the provider keys. MCP: `get_youtube_stats` under the new `stats:read` scope. Under
  `AI_MOCK_MODE` a fake Google, consent screen included, runs it all locally. Migration `0038`.
- Better comments:
  - **Pins:** a thread can point at a spot on the panel's artwork (*Pin a spot*), shown as a numbered pin.
  - **Video moments:** a thread can point at a moment of the chapter's video (*Comment* in the video preview, panel
    cut), which opens the preview there.
  - **Assignment:** threads can be assigned to a member, who is notified; the Comments page can show only yours.
  - **Before and after:** a thread shows the panel's artwork when it was started next to the art it was resolved on
    (or shows now).
  - **Production run:** the run card counts the project's open comment threads.
  - **Guest comments:** a reader link can let readers comment on panels under a name, without an account; they see only
    the threads left through that link, and the owner is notified.
  - **MCP:** `post_comment` takes `anchor`, `timecodeMs` and `assignTo`, `list_comments` takes `assignedToMe`, and the
    new `assign_comment` reassigns a thread.
  - Migration `0035`.
- Layered exports for finishing in Photoshop or Clip Studio. `psd_pages` writes one layered PSD per page: a group per
  panel with its art, frame and (hidden) layout guide, then effects, captions and dialogue, each element its own layer
  named by its text, over the lettered page as the flattened image. `layered_package` zips the text-free page, the
  lettering as one SVG (vector text and shapes) and every layer as its own transparent PNG, with `manifest.json`
  giving each file's position, size, stacking order and text. Both are on the Exports page and MCP `create_export`.
- Visual checks: the panel check now also judges identity, outfit, props, location, expression, pose against a strict
  layout guide, framing, anatomy, style and palette drift, beside headcount and stray text, and measures faces hidden
  under bubbles or captions. Each is set in project settings to off, flag only, regenerate once, or regenerate up to a
  budget (at most 3 re-rolls in a row, while the project's automatic re-rolls cost less than the budget). All aspects
  are judged in the one vision call; the panel badge says when a panel is being redrawn, or why it was not.
  A panel check no longer leaves its panel showing "generating" after it ran; the hourly maintenance puts panels left
  that way back to ready.
- Production cost planner: the *Produce* and *Update production* dialogs price what the run would still do before it
  starts, chapter by chapter (plans, prompts, panels to draw, narration, local-voice audio) plus the analysis,
  references, thumbnail and YouTube text, with the chosen models and this server's own average usage per job. They
  show what runs now and what waits for a half-price batch, the disk the new files will take, the budget left, and a
  warning when the run would reach the cap. Chapters not planned yet are estimated and marked.
  `POST /api/projects/:projectId/production-runs/estimate`, MCP `estimate_production_run`.
- Storage policy (Admin → Storage): delete files the app can do without (cached video sections, export files, older
  AI-drawn panel versions, unused narration takes, trash, prompt reference copies) once they are older than a number
  of days, and then the oldest of them until everything stored is under a size limit, whichever limit is crossed
  first. Delete automatically at the hourly maintenance pass, or ask first: administrators then see a warning at the
  top of every page, which cannot be dismissed until they approve or change the policy. Art a panel shows, approved or
  locked art, references, covers, thumbnails, uploads and narration in use are never deleted. A dry run shows what
  would go.
- Print workflow (`docs/PRINT.md`). The PDF export takes a contents page (`pdf.toc`), blank pages so every chapter
  opens on a right-hand page (`pdf.rectoChapters`), and book metadata written into the PDF (`pdf.metadata`: title,
  author, subject, keywords, language). A new `print_cover` export renders the wraparound cover as one PDF with
  bleed: the cover art on the front with the title and author, the spine sized from the interior's page count and
  the paper (KDP's white, cream and colour thickness, or a custom one) with the title when the book has 79 pages or
  more, the description on the back above the barcode area, mirrored for right-to-left books, plus a preview with the
  trim, safe areas and barcode box drawn on. `GET /api/projects/:projectId/print/cover` checks it before rendering
  (missing art, art under 300 DPI, spine too thin for text, text that had to be shortened), and the drawn text is
  measured against the safe areas after rendering. A new `print_preflight` export measures the interior the PDF
  would print: each page's resolution and its panels' art resolution, total ink, colour shift through CMYK, lettering
  outside the safe area (with KDP's gutter), the fonts the lettering uses and whether the server has them, and the
  page count and its parity. The Exports page shows the cover check live and the preflight report with a soft proof
  of any page next to it (`GET /api/pages/:id/render.png?proof=cmyk|grey`).
- Subtitles in the video preview: the narration being spoken is drawn on the picture, timed like the render's
  subtitles (a shot's whole line while it has no voiced audio), and toggled with *Subtitles* or C. On by default and
  remembered per browser.
- Hook lines for repurposed Shorts: each Short, trailer and teaser of the repurposing plan has a *Hook line* the narrator
  says before its first shot, written with the titles and captions (*Write titles, captions and hooks*) and editable.
  It is voiced with the project's narrator voice and pronunciation dictionary, holds the first shot for its length, and
  starts the subtitles and captions. `video.hook` on `video_shorts` exports.

### Fixed

- Local voice (Kokoro): a fresh build installed transformers 5, which needs a newer PyTorch than the one the image
  pins, so the voice model never loaded and narration audio failed. transformers and huggingface_hub are now pinned.

## [0.15.0] — 2026-10-05

Upgrading: pull the new images and restart. One migration (`0034_comment_agent_source`) runs on start through the
migrate service: four columns on `panel_comments` recording comments and resolutions made through an agent connection.
Existing comments count as written by hand. No new settings. Reload open tabs to get the new web app.

### Added

- Comments from agents: MCP `resolve_comment` resolves or reopens a thread, so one agent can audit a project with
  `post_comment` and another (or you) can read the open threads with `list_comments`, fix them and resolve them.
  Every comment and resolution shows whether it was written by hand or through an agent connection ("MCP"); only the
  member whose connection it was also sees its name. Notifications say "via MCP". Migration `0034` adds the columns.
- Thumbnail variants: Exports → YouTube package shows every thumbnail headline composited on the same art side by
  side, each with *Use* and a full-size download, and the headlines are now editable there. The YouTube package
  export ships each one as its own image (`thumbnails/1-….png`) next to the title options in `titles.txt`, for
  YouTube's Test & compare. No images are generated for them.
- Shot variety check: runs of panels repeating the same shot size (four in a row) or framing (the same size and
  angle, three in a row) are flagged on the storyboard (*Repeated shot* filter, with the run on each card) and on the
  Health page, and returned by `GET /api/projects/:projectId/shot-variety` and MCP `get_project_checks
  check=shot_variety`. It reads the plan only: nothing is spent.
- Audio check (Narration QA → *Check audio*, or `audio: true` on the narration lint routes and `run_narration_lint`):
  measures the voiced narration with no model and nothing spent, and flags silent takes, clipping, a stall inside a
  line and lines much louder or quieter than their chapter, plus chapters out of step in loudness. A *Loudness* tab
  shows each chapter's integrated loudness, range and true peak (EBU R128). Audio findings offer *New take*, which
  synthesizes the lines again even where the same take is cached (`newTake` on chapter synthesis; the one-segment
  route's `force` now does the same).
- Captions on Shorts: a Shorts cut (Exports → Shorts, or a Short, trailer or teaser on the Repurpose page) can have its
  narration drawn into the picture, in three styles: a clean line at the bottom, a few large words in the centre, or
  two lines at the bottom. `video.captions` on `video_shorts` exports and on repurposing items; off by default, and
  long videos keep the `.srt` only. Not yet for Japanese, Korean, Chinese, Hindi or Thai narration: the render image
  has no font for those scripts.

### Fixed

- A link to one panel of a page (a comment notification, the open-comments list, a storyboard card) now opens the
  page editor on that panel; it opened on the page's first panel.
- Repurpose no longer crashes the tab on long projects: each item's panel pick list (one row and thumbnail per panel)
  is built only while it is open, and its thumbnails load as they scroll into view.
