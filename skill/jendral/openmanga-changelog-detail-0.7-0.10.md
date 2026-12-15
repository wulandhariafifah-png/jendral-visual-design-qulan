# OpenManga changelog detail — 0.7-0.10

Verbatim release entries for reader links, exports, trash rules, preview, MCP, experts, outfits. Each entry describes that release as of its date; a later release in the main changelog index may supersede it. Open this file for exact upgrade steps, migrations, settings, MCP names, limits, or fixes in this range.

## [0.10.0] — 2026-09-28

Upgrading: pull the new images and restart. One migration (`0019_share_links`), applied by the migrate service on
start; no configuration changes. Reload open tabs to get the new web app.

### Added

- **Reader links.** Share a project or one chapter as an unlisted, read-only link from the overview's Share button;
  anyone with it can read the lettered pages without an account, page by page (tap or arrow keys, following the
  reading direction) or as one long scroll. Revoke a link to close it at once.
- **Video thumbnails.** Generate thumbnail draws text-free 16:9 art that keeps one side clear; the headline is
  composited by the app, so it can be reworded or moved to the other side for free and downloaded as a 1280×720 PNG.
  It never replaces the cover.
- **Print and e-reader exports.** PDF in Amazon KDP trim sizes (5×8 to 8.5×11) printed full bleed with the trim box
  set; CBZ comic archives with ComicInfo.xml (series, number, writer, language, right-to-left) for Komga, Kavita and
  comic readers; fixed-layout EPUB with the cover, reading in the book's direction.
- **Move bubbles off faces.** The consistency check now also reports where each face is. In the page editor's
  lettering tools, "Move bubbles off faces" re-places the bubbles and captions of a page, chapter or project off the
  faces and points each tail at its speaker. Panels without a current check are left as they are.
- **Play chapter** on the Pages / Shots list, and **previous / next chapter** links on the chapter page.
- **Generate all locations / props** lets you pick the kind of reference (wide view, panorama or sheet; single view
  or turnaround) and says how many already have each kind.

### Changed

- **Phones.** The header's links move into a menu button, and no page scrolls sideways any more: grid columns, selects,
  long ids and file names, and toolbars all fit a 390 px screen.
- The chapter page's actions are grouped: review actions first, each model picker next to the AI action it controls,
  delete last. The page editor's inspector tabs all fit.
- The panel consistency check is a visible **Run check** button (and **Check again** once checked) instead of a
  clickable status label.
- A trashed character, location or prop shows the images that went to the trash with it, dimmed, with a Restore
  button.

### Fixed

- The Realistic style in a black-and-white project asks for black-and-white photography instead of manga ink and
  screentones, and a non-film realistic panel is no longer called a "live-action film panel".
- MCP `get_image` no longer returns images that are in the trash.

## [0.9.9] — 2026-09-28

Upgrading: pull the new images and restart. No migrations and no configuration changes. Reload open tabs to get the
new web app.

### Changed

- **Deleted images leave the generation history.** A generation keeps its row, cost and prompt, but once its image is
  deleted the row shows it as deleted instead of the picture. The job's page offers **Restore image** while it is
  still in the trash.
- **Trashing a character, location or prop trashes its reference images too.** Restoring it brings back exactly those
  images, not ones deleted separately before. Items already in the trash before this release keep their images live.
- Trashed images are served only to the trash views (asset library, cast and world trash).

## [0.9.8] — 2026-09-28

Upgrading: pull the new images and restart. No migrations and no configuration changes. Reload open tabs to get the
new web app.

### Added

- **Realistic style.** A new built-in style preset for photorealistic, live-action looking images — film shots that
  look like stills from a movie, with real faces, materials and light. With it, image prompts ask for live-action
  photography instead of comic panels or illustration. Pick it for a new project or switch an existing one on the
  World page; use it with full colour. A style described from a photograph can turn on the same behaviour.

## [0.9.7] — 2026-09-27

Upgrading: pull the new images and restart. No migrations and no configuration changes. Reload open tabs to get the
new web app.

### Added

- **See how much disk a project takes.** The project overview shows the space its files use — artwork, references,
  narration, exports and derived copies — and how much of it is in the trash. Database rows are not counted.
- **Delete exports and narration audio, files included.** The Exports page can delete one finished export or all of
  them; running exports are kept. The Narration page can delete the audio of a chapter (in the selected language) or
  of the whole project; the lines stay, ready to synthesize again, and deletion is refused while synthesis is queued
  or running. The files leave the disk at once rather than going to the trash.

## [0.9.6] — 2026-09-27

Upgrading: pull the new images and restart. No migrations and no configuration changes. Reload open tabs to get the
new web app.

### Fixed

- **The video preview keeps its narration playing in a background tab.** Switching to another tab or app used to
  silence it after the current line while the preview kept running. Narration is now scheduled on the browser's
  audio clock, which keeps going in the background, and the picture catches up when you come back.
- In full screen the video preview's shot list and settings kept the theme's colours on a black background and were
  hard to read; full screen now uses the app's own background around the picture.
- The fifth line of the video preview's shot list is shown in full.

## [0.9.5] — 2026-09-27

Upgrading: pull the new images and restart. No migrations and no configuration changes. Reload open tabs to get the
new web app.

### Changed

- **The video preview is nearly full screen.** It opens at 95% of the window, and the picture takes all the room the
  controls leave. Play, previous/next, the progress bar and the time are always visible; the shot list (five rows,
  following the shot being played) and the render settings fold away and remember how you left them. A full-screen
  button (or the F key) fills the whole screen, and clicking the picture plays or pauses it.

## [0.9.4] — 2026-09-26

Upgrading: pull the new images and restart. No migrations and no configuration changes. Reload open tabs to get the
new web app.

### Fixed

- **An open project no longer floods the server while images generate.** Every generation update reloaded every list
  in the project (batches, characters, locations, chapters, usage), several times per image, until the server's rate
  limit started refusing the page's requests. Only what changed is reloaded now, and updates arriving together are
  combined into one reload at most every 2 seconds.
- The batch and job lists poll every 15 seconds while work runs (was 4–5), and narration progress every 10 (was 3).
  Live updates carry the changes; polling only covers a dropped connection.

## [0.9.3] — 2026-09-25

Upgrading: pull the new images and restart. No migrations and no configuration changes. Connected agents see the new
tool after refreshing or reconnecting their OpenManga connector.

### Added

- **Agents can look at images, not just their ids.** The new MCP tool `get_image` returns the picture itself: a panel's
  current artwork, a page as readers see it (speech bubbles, sound effects and captions included), a character,
  location, prop or style reference, or any image in a project, at 384, 1024 or 2048 px. It follows the same access
  rules as every other tool and generates nothing.

## [0.9.2] — 2026-09-25

Upgrading: pull the new images and restart. No migrations and no configuration changes.

### Fixed

- **Claude can connect over MCP.** Claude's client description lists a sign-in type OpenManga never uses (`jwt-bearer`)
  next to the standard ones, and was refused as unsupported ("This app is not registered with this OpenManga
  server"). A client now only has to support the standard code flow.
- An expert's reply, watched as it is written, now ends on the whole reply. The last part was dropped from the live
  view, which stopped on a partial answer until the page reloaded. The live view also starts listening before it says
  it is ready, so the beginning of a reply sent right away is not missed.

## [0.9.1] — 2026-09-25

Upgrading: pull the new images and restart. No migrations and no configuration changes.

### Fixed

- Narration audio no longer fails with an internal error when its line is rewritten while the audio is being made (for
  example, an agent writing narration chapter by chapter). The unneeded audio is discarded and the job reports
  "Segment was deleted".
- The narration page no longer floods the server while a chapter is being voiced. Every audio update used to reload
  the chapter's narration and panels, thousands of times a minute, until the rate limit refused requests and the page
  stopped updating. Updates are now combined into one reload every 1.5 seconds.

## [0.9.0] — 2026-09-24

Upgrading: pull the new images and restart. Two migrations run automatically: `0017_mcp` adds the agent-access tables
and a nullable `audit_events.service_id` column, and `0018_mcp_claims` adjusts one of those new tables, so existing
projects are untouched. The nginx image changed too (routes for `/mcp`, `/oauth/` and `/.well-known/oauth-*`), so pull
it along with the app image. Nothing needs configuring: the endpoint is `<your origin>/mcp`; the optional `MCP_*`
variables are in `.env.example` and [MCP](docs/MCP.md).

### Added

- **AI agents can work on your projects (MCP).** OpenManga serves a Model Context Protocol endpoint at `/mcp`, so
  ChatGPT and other MCP agents can create projects, write and analyse stories, plan chapters, fix panels, write and
  synthesize narration and export — as you, within the limits you set. 70 task-shaped tools cover the pipeline, and
  every call goes through the same checks as the app (project membership, budgets, locked versions, validation).
- **Connect ChatGPT with OAuth.** Add `https://<your host>/mcp` as a connector; you sign in to OpenManga as usual
  and choose on a consent page what it may do: which scopes, all projects or selected ones, whether it may create
  projects, and whether sensitive actions ask you first. Your provider keys are never shared with it.
- **Personal access tokens** for other agents, shown once, with the same choices and an optional expiry.
- **Approvals.** With "Ask me first", spending provider credits, deleting, applying an analysis, locking versions,
  exports and other sensitive actions wait under **Agents → Waiting for you**: approve or deny, once or always for
  that project. Remembered decisions can be flipped or removed. A request whose target changed meanwhile is not run.
- **Paste mode through the agent.** Manual jobs work end to end: the agent reads the exact prompt and answer format
  (with the images a question is about), answers, and the job continues — a chapter plan question by question.
- **Agent access page** listing connections (scopes, projects, last use; edit or revoke), approvals, history and
  remembered decisions. Everything an agent does is in the audit log as "*connection* via *you*".

### Fixed

- A panel consistency check started without an API key (paste mode) failed with a missing-credential error instead
  of waiting for a pasted answer.

### Changed

- CI: `docker/setup-buildx-action` 4.4.1 and `docker/build-push-action` 7.4.0.

## [0.8.0] — 2026-09-24

Upgrading: pull the new images and restart. One migration (`0016_experts`) runs automatically and only adds tables,
so existing projects are untouched. The nginx image changed too (a new unbuffered route for streamed replies), so
pull it along with the app image.

### Added

- **Experts: brainstorm and develop a series with specialists, outside any chapter.** Ten built-in experts, each a
  long, studio-written system prompt with openers: Topic Scout, Title Doctor, Thumbnail Designer, Story Developer,
  Character Designer, World Builder, Hook & Pacing Editor, Narration Scriptwriter, Beta Reader and Channel Strategist.
  You can also write your own, or start from a copy of a built-in one.
- **Chats are kept**, listed and searchable, and each keeps its own copy of the expert's prompt. That copy can be
  adjusted for one chat, and editing or deleting the expert never changes a chat already under way. A reply can be
  written again, copied, or retried after a failure.
- **Talk about a project.** A chat can be tied to one of your projects: its cast, places, props, world notes, art
  style and chapter summaries go with every reply. The expert writes in the project's language, and asks for the
  full text when a summary is not enough to judge.
- **Images in and out.** Attach images by button, drag and drop, or paste. Tick *Generate image* for a picture with
  the reply, at the shape you choose. In a project, it follows the art style and draws the characters and places the
  prompt names from their approved references. The Thumbnail Designer starts at 16:9 with the image on, and overlay
  text stays out of the picture.
- **Replies stream in** as they are written: Anthropic, the OpenAI-style providers, and DeepSeek. They render
  Markdown (headings, lists, tables, code) without ever letting a reply inject markup.
- **No API key needed:** a reply can wait for an answer pasted from any chat, with the image that chat made.
- Expert chat spend appears on your Usage page, including chats with no project.

### Changed

- Text providers can pass an answer on as it arrives. DeepSeek streams only when something listens, so the planning
  steps send exactly the request they did before.

## [0.7.0] — 2026-09-24

Upgrading: pull the new images and restart. Two migrations run automatically: `0014_outfit_assignments` adds a table
and `0015_planned_lettering` adds a nullable column, so existing projects are untouched. Outfits already worn by
naming them in a panel's outfit text keep working the same way. Chapters planned before this release have no kept
dialogue to letter; re-plan one to get it.

### Added

- **Outfits are switched on panels, the way a costume change happens in the story.** In the panel editor each
  character gets outfit chips with their reference images. A pick holds *from this panel on*, across pages and into
  later chapters, until the next change, or for *only this panel*. The editor says what is worn and where it was set
  ("since Ch.1 p.3 panel 2"), and the character page lists every change in reading order. A panel's outfit now reaches
  the prompt by its own description, not only its name, and sends that outfit's approved reference image. The default
  outfit is finally used.
- **Chapter plans switch outfits too.** The planner sees each character's outfits; naming one records a change from
  that panel on, or for one panel only with `outfitScope: "panel"`. Re-planning replaces the plan's changes instead
  of stacking them.
- **Locations can be drawn as a panorama or as a sheet of every side, and props from every angle.** Each is one image,
  picked from the kind dropdown the character page already had; a panel told it is looking at a sheet or panorama
  draws only the one view it needs.
- **Letter from plan.** With automatic lettering off, the plan's dialogue and SFX are now kept on each panel instead of
  thrown away; Editor → Lettering places them on request. Bubbles go where the plan said text fits.
- **The text steps see what they are asked to use.** The chapter planner gets each location's key features and
  lighting, prop summaries, the cast's distinctive features, personality and mannerisms, the protagonist,
  relationships from the story analysis, and every fact revealed in earlier chapters. Narration gets the chapter's
  cast (for names and pronouns), the world notes, the previous chapter, and each panel's emotion and dialogue.
- **What a scene changed carries into the scenes after it** ("left sleeve torn"), for the people it is about, and a
  scene that states no starting state starts where the previous one ended.
- **New prompt versions say how to use that data**: `page-planning` v6 (with `shot-planning` v3, `strip-planning` v2
  and the split-planning passes derived from them) on naming outfits, acting the cast and not repeating earlier
  revelations; `panel-prompts` v4 on writing each named character in the named location; `narration` v5 on names
  and pronouns from the cast. Nothing else in them changed, and earlier versions stay registered.
- **The story analysis keeps more of the world**: uniforms, recurring scenery, vehicles, genre, tone and themes go
  into the world notes, and its summary fills an empty project description, which the cover is drawn from.

### Fixed

- **Outfit references were drawn without the character.** The prompt told the model to reproduce the approved design
  from reference image 1, and no image was sent, so every outfit drifted into a different face.
- **Prompt preparation saw database ids instead of names**, so it could not tell whose pose was whose.
- **The panel check compared clothes with the default wardrobe**, so any outfit change read as a mismatch; it also
  ignored text drawn into the art and never showed its notes. It now checks the outfit worn, reports drawn text, names
  the problem on its badge, and saves its prompt on the job page.
- **Editing a wardrobe did not reach panels, and a new appearance version wore the old one's clothes.** The default
  outfit now follows the wardrobe of the version it was made from.
- **Reference jobs recorded template version 1** whatever template drew them; they now record the real one.
- **The prompt and pipeline docs had fallen several versions behind**; they now list the live versions, and say what
  each text step is given.
