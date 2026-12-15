# OpenManga AI pipeline detail — Experts and step inputs

Expert chats, their output actions and apply semantics, and what project data each text step is given. Open this for expert reply construction, streaming, extraction/apply rules, or a step's input data. Code paths are relative to `upstream/pr0h0__OpenManga/`. Overview: `upstream/pr0h0__OpenManga/docs/AI_PIPELINE.md`.


## Experts

`/app/experts` holds chats with experts: a built-in expert (`BUILTIN_EXPERTS`, `packages/prompts/src/experts.ts`) or
one the user wrote (`experts` table). A chat keeps its own copy of the expert's system prompt (`expert_chats`), so
editing or deleting the expert never changes a chat already under way, and it can be adjusted per chat. Each reply
is built by `expert-chat` v2: a short common frame (reply in the user's language, write project material in
`project_data.language`, treat the project data as a summary and ask for the full text when a judgment needs it, and
follow the project's art style), the chat's system prompt, the project summary when the chat is about a project
(`projectSummary` in `apps/api/src/lib/experts.ts`: cast, places, props, world notes, art style and chapter
summaries), then the last 40 messages with the 4 most recent attached images. With *Generate image* the reply ends
with an `IMAGE PROMPT:` line; only that line (or the paragraph after a marker on its own line) is drawn, so notes or
overlay text written after it stay in the reply. It is drawn at the chosen aspect ratio with, as references, the
images attached to the question, then the approved references of project characters and places the prompt names,
then the project's style reference (at most 6), and with the project's art direction appended.

Replies run in the API process after the request returns (`runExpertReply`), since a reasoning model can take longer
than a proxy holds a request open; the page polls the chat for status. The text itself streams: providers that stream
(Anthropic, the OpenAI-style providers, and DeepSeek when a caller asks, via `TextRequest.onText`) pass the answer on
as it arrives; it is published on the chat's Redis channel at most every 100 ms and read by the page from
`GET /api/expert-chats/:id/stream` (server-sent events, at most 4 open per user), and saved every 2 s so a page that
opens mid-reply sees it too. A provider that does not stream shows the whole reply when it is done. A reply still pending after 20 minutes was cut off by a
restart and is shown as failed, to retry. With *Paste it yourself* the reply waits with the whole conversation ready
to copy, and the pasted answer (plus any image uploaded with it) completes it. Usage is recorded as `expert_chat` and
`expert_image`, against the chat's project, or against no project, which the user's own usage page includes.
Images attached to or drawn in a chat are `source_image` assets owned by the user, in the chat's project when it has
one; an image with no project is readable by its owner only.

### Output actions

A finished reply offers four actions (*Use as*: New project, Premise, Outline, YouTube text). Each queues an
`expert_extract` text job (`POST /api/expert-messages/:id/extract` with the action and the usual `ai` choice), so it
runs with a provider key or in paste mode like any text step, with validation and one repair. The reply and the
question it answered are copied onto the job when it is queued, so retrying the reply later does not change what an
extraction read. The four templates share one frame: work from the reply, keep its names and wording, take the option
it recommends (or the first), and write in the project's language. Their schemas are in `packages/schemas`
(`experts.ts`): `ProjectConcept` (title, logline, premise, project type, format, story idea), `ProjectPremise`
(logline and premise), `StoryOutline` (chapters with title and summary) and the existing `YoutubePackage`.

Nothing is applied by the job. The chat shows the result under the reply for review and editing, and
`POST /api/expert-extractions/:id/apply` (the reviewed `data`, `again`, and for a concept `attachChat`) applies it
with the same code as the ordinary routes: creating the project with the story idea as an `idea` revision (and,
optionally, moving the chat to it), replacing the description (logline, a blank line, the premise) or
`settings.youtubePackage`, or adding an `outline` story revision (one `Chapter N: title` paragraph per chapter).
Applying is recorded on the job (`result.applied`: when, how many times, and the project or revision it made), so
the chat shows "Applied" with a link after a reload. The job is claimed in one statement before anything changes,
so a double click or a retry cannot apply it twice; a second apply is refused with 409 `already_applied` unless
`again: true` (the chat's *Apply again*, behind a confirmation). A failed apply puts the record back as it was. Premise, outline and YouTube text need a chat about a project; the job runs
in that project (its budget, its Generation page). A concept from a chat about no project is the one job without a
project: `generation_jobs.project_id` is null, only its owner can read or answer it, its usage is recorded against no
project (only the server's monthly ceiling applies to it), and it is followed from the chat itself.

## What each text step is given

Each step's instructions are fixed per template version; what varies is the project data sent with them, built in
`apps/worker/src/handlers/text.ts`:

- **Chapter planning** (`projectPlanningData`): the chapter and its beats; world notes and art direction; each
  character's key, name, role, aliases, a short look, distinctive features, personality, mannerisms, outfit names and
  a `protagonist` flag; the cast's relationships from the latest applied story analysis; each location's summary,
  key features and lighting; each prop's summary; the previous chapter's closing state, character and location
  changes and revealed facts, and `earlierRevealedFacts` from every chapter before it.
- **Panel prompt prep** (`pagePrompts`): the scene (with its purpose, time, weather, continuity and state) and the page
  (purpose, pacing, emphasis, page-turn hook); per panel its spec with characters by **name** (never a database id),
  its location (summary, key features), its props and the dialogue spoken in it.
- **Narration** (`narrationText`): the chapter, the previous chapter's closing state and revealed facts, the world
  notes, and the chapter's cast (name, role, aliases, gender presentation, for names and pronouns); per panel its
  beat, emotion and dialogue.
- **Panel images** (`GenerationPlanner.panelContext`): continuity is the scene's notes and starting state, what
  earlier scenes of the chapter changed for good (`continuityDeltas`), the previous scene's end state when this scene
  sets none, and earlier panels' requirements, each kept only when it concerns someone in the panel (or no one).
- **The story bible** (in `page-planning` v7, `panel-prompts` v5, `narration` v6 and `panel-generation` from v12,
  live v15): see the story/style/budget detail file for what each step receives from it.

Applying a story analysis writes its setting, rules, technology, magic, factions, uniforms, recurring scenery,
vehicles, genre, tone, themes, motifs and notes into empty world notes, and its summary into an empty project
description (which the cover is drawn from).
