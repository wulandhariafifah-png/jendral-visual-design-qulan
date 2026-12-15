# OpenManga AI pipeline detail — stages, providers and experts

Exact stage table (job kinds, queues, live template versions, outputs), panel reference attachment, thumbnail and YouTube package mechanics, BYOK/provider resolution, and Meta and Gemini specifics. Open this for a job kind, template version, endpoint or provider behaviour. Code paths are relative to `upstream/pr0h0__OpenManga/`. Overview: `upstream/pr0h0__OpenManga/docs/AI_PIPELINE.md`.

| Stage | Job kind / queue | Template (live version) | Output |
| --- | --- | --- | --- |
| Story analysis | `story_analysis` / text-ai | `story-analysis` v3 | `StoryAnalysis` → review → apply creates characters/versions/aliases/outfits, locations, props, chapters; on a project that already has them it is additive (existing chapters keep their pages, new ones are inserted, nothing is removed; `GET /api/story-analyses/:id/diff` shows the changes first) |
| AI rewrite | `story_rewrite` / text-ai | `story-rewrite` v1 | a new `story_revisions` row |
| Chapter planning | `chapter_plan` / text-ai | `chapter-outline` v3 then `scene-pages` v3 once per scene (`shot-outline`/`scene-shots` for a film project, `vertical-shot-outline`/`vertical-scene-shots` for a 9:16 one, `strip-outline`/`scene-strip` for a vertical strip); a batched run makes one call with `page-planning` v7, `shot-planning` v4 or `strip-planning` v3 | `ChapterPlan` → scenes, beats, pages (layout template), panels, panel specs, bubbles and SFX (placed at once with auto-placement on, else kept on the panel for Editor → Lettering → Letter from plan, placed in the panel's planned negative space), narration captions, chapter memory |
| Panel prompt prep | `page_prompts` / text-ai | `panel-prompts` v5 | per-panel prompt draft sections (`panels.prompt_draft`, status `prompt-ready`) |
| Narration text | `narration_text` / text-ai | `narration` v6 | narration lines → TTS segments |
| References | `character_reference` … `style_reference` / image-generation | `character-reference`, `prop-reference` v5, `location-reference` v6 (location and prop take a kind: panorama, sheet, multi-angle; a location one of its states, drawn from the approved design), `style-reference` v5 | full-resolution canonical asset + a draft `reference_assets` row |
| Panels | `panel_generation` / image-generation | `panel-generation` v15 | a new `panel_art` asset, activated on the panel |
| Model comparison | `panel_generation` / image-generation, one job per model with `parameters.compare` | `panel-generation` | each run's artwork kept as a version (not activated) and checked without touching the panel's own check; the pick becomes the active artwork (`/api/panels/:id/compare`) |
| Coverage sheet | `coverage_sheet` / image-generation | `coverage-sheet` v1 | one image of a panel's moment from nine camera setups (a `source_image` asset, not the panel's art); picked cells become strict layout guides with their setup's shot type and angle (`POST /api/coverage-sheets/:jobId/use`) |
| Image tools | `panel_edit` / image-edit for repair, relight, background, colorize, expression and outpaint; none for upscale, line art and palette | `panel-edit` v4 with the tool's instruction and a mask made for it (the whole picture, or the new area of a wider canvas for outpainting) | a new `panel_art` version, made active; `POST /api/panels/:id/tools` |
| Masked edit | `panel_edit` / image-edit | `panel-edit` v4 | a new `panel_art` asset with `parent_asset_id` set |
| Cover | `cover` / image-generation | `cover` v4 | cover artwork (the title is composited by the app) |
| Video thumbnail | `thumbnail` / image-generation | `thumbnail` v1 | text-free 16:9 art saved as `settings.thumbnail`; the headline is composited by the app |
| Panel QA | `panel_check` / text-ai | `panel-check` v3 | `panels.qa` verdict and face boxes from a vision model (opt-in) |
| Narration timing | `narration_retime` / text-ai | `narration-retime` v1 | `NarrationRetime`: the chosen lines rewritten to a word budget each, kept on the job until the user applies them (`upstream/pr0h0__OpenManga/docs/VIDEO_EXPORT_REFERENCE.md`, timing pass) |
| Social copy | `social_copy` / text-ai | `social-copy` v1 | `SocialCopy`: a title and caption per repurposing item, written into `settings.repurpose.items` by id (only the items asked for) |
| Narration QA | `narration_lint` / text-ai | `narration-lint` v1 | `NarrationLintReport` stored as `narration_findings` (source `ai`) for the chapter |
| Audio check | `audio_check` / text-ai | — (no model) | Measured takes and chapter loudness, stored as `narration_findings` (source `audio`) |
| Narration import | `narration_import` / text-ai | — (local Whisper) | A recording made elsewhere cut into the segments it reads, each a take with provider `import` (see *Imported narration* in the narration/coverage detail file) |
| Narration fixes | `narration_fix` / text-ai | `narration-fix` v1 | `NarrationFix` checked against the flagged lines, returned as before/after proposals in the job result; applied only when the user confirms |
| Story coverage | `story_coverage` / text-ai | `story-coverage` v1 | one `StoryCoverageMap` per part of the source; the findings and shares are computed from them and kept in the job result |
| YouTube package | `youtube_package` / text-ai | `youtube-package` v2 | `YoutubePackage` (titles, description, tags, pinned comment, thumbnail headlines) saved to `settings.youtubePackage`, editable there |
| Story bible extraction | `bible_extract` / text-ai | `bible-extract` v1 | `BibleExtraction` (proposed facts and character states) in the job result; saved only when the user applies the reviewed list (see the story/style/budget detail file) |
| Video edit in words | `video_edit` / text-ai | `video-edit` v1 | `VideoEditPlan` turned into reviewed edits by id (`VideoEditOp`, each with what it would change) in the job result; applied only when the user applies the ticked or changed ones (`POST /api/projects/:projectId/video-edits/:jobId/apply`) |
| Lettering translation | `lettering_translate` / text-ai | `lettering-translate` v1 | `LetteringTranslation` → `lettering_translations` for the chapter and language (hand edits kept); page renders and exports with `language` letter in it |
| Story timeline extraction | `timeline_extract` / text-ai | `timeline-extract` v1 | `TimelineExtraction` (proposed events in story-time order, with story days, births and the chapters that tell them) in the job result; saved only when the user applies the reviewed list (see the story/style/budget detail file) |
| Continuity check | `continuity_check` / text-ai | `continuity-check` v1 | `ContinuityReport` → `continuity_findings` (the chapter's open findings replaced) and each fixed rule's verdict on the job result |
| Image description | `image_describe` / text-ai | `image-describe` v2 | `ImageDescription` for the requested aspects, in the cross-project library; applying one creates a new version, never edits in place (see *Describe a reference image* in the vision/artwork detail file) |
| Expert output actions | `expert_extract` / text-ai | `expert-concept`, `expert-premise`, `expert-outline`, `expert-youtube` v1 | `ProjectConcept`, `ProjectPremise`, `StoryOutline` or `YoutubePackage` in the job result, applied only when the user confirms (see Experts) |

Narration synthesis and exports are separate job families (`audio_jobs` on the `tts` queue, `export_jobs` on
`export`); see `upstream/pr0h0__OpenManga/docs/ARCHITECTURE.md` for the queue table and `upstream/pr0h0__OpenManga/docs/PROMPT_SYSTEM.md` for the templates.

A job keeps its row, compiled prompt and cost after its image is deleted: the generation history then shows the
output as deleted (`outputDeleted`) instead of the picture, and the job's page offers **Restore image** while the
image is still in the trash.

A panel generation attaches, in this order and at most eight: the approved character references (each followed by
the reference of the outfit worn), the location, the props, the project style, the panel's **layout guide** (a
sketch or pose the user uploaded or drew, role `layout_guide`, always given a slot), and last the previous panel of
the scene for continuity only. The prompt names each one; the guide is read for composition, framing and poses only
(`loose` or `strict`), never for style or identity, and masked edits leave it out. It is also the one reference
sent large: a lossless PNG fitting 1024 px instead of the 192×288 derivative, because a pose lives in thin strokes.
In strict mode a `POSE / LAYOUT` section right after the goal line says the sketch wins over the written composition
on pose, placement and framing. Details and the reasons for the order are in `upstream/pr0h0__OpenManga/docs/IMAGE_REFERENCES.md`.

The video thumbnail (`POST /api/projects/:projectId/thumbnail`, same body as the cover plus `side: left|right`) draws
16:9 art that keeps that side dark and clear. The title and subtitle stay text in `settings.thumbnail`, and
`GET /api/projects/:projectId/thumbnail.png` composites them at request time (1280 px wide by default), so rewording
the headline or moving it to the other side costs nothing. It never replaces the cover. The YouTube package's
thumbnail headlines are previewed side by side on the same art (Exports → YouTube package → *Thumbnail variants*,
each with *Use* and a full-size download), and the package export ships each one as its own image under
`thumbnails/`, next to every title option in `titles.txt`: title and thumbnail variants to compare or A/B test, at no
image cost.

The YouTube package (`POST /api/projects/:projectId/youtube-package`, `ai` and `batch` like any text step; Exports →
YouTube package in the app) writes the publishing text from the project's title, description, chapter summaries and
cast, and the current thumbnail headline. The result is saved to `settings.youtubePackage` and edited there; the job
keeps no copy. A project's `settings.youtubeRules` (Settings → Thumbnail & YouTube text, usually from its channel
profile) go along as `<channel_rules>`: `titleRules` the titles follow, a `descriptionTemplate` whose fixed text is
kept and whose `{hook}` and `{summary}` the model writes (`{title}` and `{author}` are filled in by the worker first),
and `tags`, which the worker puts first on every package as written. A video render that spans more than one chapter also writes `<name>.chapters.txt`, one
`m:ss Chapter N: title` line per chapter with the first pinned at `0:00`. The `youtube_package` export makes no AI
call: it zips the newest full video of the same scope (never a partial or page-selection render; with its `.srt` and
`.chapters.txt`), the composited
thumbnail when there is one, and the text files, with the chapter lines appended to the description. It fails if the
text has not been written or no video has been rendered.

**No server-level provider keys.** Every text and image run uses a key a user added. The only server-side AI paths are
`AI_MOCK_MODE` (in-process fakes, the zero-key demo) and local Kokoro TTS. A run without a credential is refused with
422 `credentials_required`; preflight and the bulk-estimate endpoint report whether the caller has a usable text and
image key. The content-filter fallback and the vision consistency check are opt-in and must name one of the user's own
credentials. A text run can opt out of providers entirely with `ai: {manual: true}`: the job compiles its prompt, parks
as `awaiting_input`, and finishes from an answer pasted back in — validated against the same schema, billed nothing.
See [WITHOUT_API_KEYS](upstream/pr0h0__OpenManga/docs/WITHOUT_API_KEYS.md). Timeouts and concurrency for whichever provider a run picks come from `AI_TEXT_TIMEOUT_MS`,
`AI_TEXT_MAX_CONCURRENCY`, `AI_IMAGE_TIMEOUT_MS` and `AI_IMAGE_MAX_CONCURRENCY`. Image quality defaults to
`IMAGE_QUALITY=low` and the output size menu to `IMAGE_SIZES`.

**Bring your own key (BYOK) and per-run model choice.** Users add provider keys in Account → AI providers (DeepSeek,
OpenAI, Anthropic, Google, Meta, OpenRouter, ElevenLabs, or any public-HTTPS OpenAI-compatible endpoint). Keys are
verified by listing models, encrypted with AES-256-GCM, never returned (only `…last4`), redacted from logs, and usable
only by their owner — checked again in the worker (`upstream/pr0h0__OpenManga/docs/SECURITY.md` has the encryption and rotation detail). Every
text/image generation and narration synthesis accepts `ai: { credentialId, provider?, model? }`; the choice is
validated at request time (`apps/api/src/lib/ai.ts`) and stored on the job (`generation_jobs.parameters.ai`,
`audio_jobs.options.ai`), so a retry keeps it. `ProviderResolver` (`packages/services/src/providers.ts`) builds the
provider per job and caches instances per credential+model, so concurrency limiters and rate-limit cooldowns are
shared by every job using the same key. `credentialId: null` has no server key to fall back to and is refused outside
`AI_MOCK_MODE`.

**Which provider runs a job** is decided by the credential the run names: its `kind` selects the implementation and
its base URL defaults from the provider catalogue (`packages/domain/src/providers.ts`). Custom base URLs must resolve
to public addresses, which blocks internal services. In `AI_MOCK_MODE` keys are stored unverified and every run uses
the fakes. Unpriced models record tokens at $0 until an admin adds a rate snapshot.

| Capability | Implementations (`packages/ai-text`, `packages/ai-image`, `packages/audio`) |
| --- | --- |
| Text | DeepSeek native; Anthropic Messages (streamed); OpenAI-style streaming chat for OpenAI, OpenRouter, Meta, Google (`/v1beta/openai`) and custom endpoints |
| Images | OpenAI Images; Gemini `generateContent`; Meta `muse-image-1.0` (`/images/generations`, references and edits through `/images/edits` as data URLs, masks as an instructed extra image, flat $0.01/image via `image_unit_rate`); OpenRouter (chat completions with `modalities: ["image","text"]`) |
| Voice | Kokoro (local, the default); OpenAI `/audio/speech` (PCM); Gemini TTS (L16); ElevenLabs (`pcm_24000`) — all wrapped as 24 kHz mono WAV so they concatenate with Kokoro |

**Structured output.** Text runs always go extract → validate against the Zod schema → one `json-repair` call → fail
clearly. `packages/ai-text` recovers JSON from prose, fences, trailing commas and cut-off responses before giving up.

**Meta text.** `MetaMuseTextProvider` (`packages/ai-text/src/meta.ts`) calls the Meta Model API
(`/chat/completions`, OpenAI-compatible) with `stream: true` and `stream_options.include_usage`, because Meta may 504
long non-streaming requests; deltas are assembled into the same `TextResult`, so extract → validate → repair is
unchanged. Temperature is omitted unless a caller sets one (Muse Spark is tuned for 1.0). `*-contributor` models are
cheaper because Meta may train on prompts and completions.

**Gemini images.** `GeminiImageProvider` (`packages/ai-image/src/gemini.ts`) calls
`POST {credential base URL}/models/{model}:generateContent` with `responseModalities: ["IMAGE"]` and
`imageConfig {aspectRatio, imageSize}`; the prompt is followed by labelled inline reference images. Gemini has no mask
parameter, so a masked edit sends the full-resolution target and then the mask as an extra image with an instruction
("change only transparent areas"). Aspect ratios snap to the nearest of 1:1, 2:3, 3:2, 3:4, 4:3, 4:5, 5:4, 9:16, 16:9,
21:9; output is usually JPEG around 1K. Usage maps `promptTokensDetails`/`candidatesTokensDetails` by modality into
image and text tokens; costs use the seeded `google/*` rate snapshots, which price image output per token (~1120
tokens for a 1K image). Safety finish reasons (`IMAGE_SAFETY`, `PROHIBITED_CONTENT`, …) and `promptFeedback.blockReason`
become non-retryable `content_policy`; a response with no image is a retryable `invalid_response`.
