# OpenManga AI pipeline detail — narration and story coverage

Narration pauses, pronunciation, deterministic and AI narration QA, audio check, story coverage, imported narration and narration languages. Open this for thresholds, finding lifecycles, or alignment and cutting rules. Code paths are relative to `upstream/pr0h0__OpenManga/`. Overview: `upstream/pr0h0__OpenManga/docs/AI_PIPELINE.md`.

## Narration pauses and style

Segments get `narrationPauseMs` (default 350 ms) after them; the last segment of each scene and of the chapter gets
`sceneBreakPauseMs` (700 ms). Pauses are applied at compose time, so `POST /api/chapters/:id/narration/pauses`
re-applies the settings without touching audio. `narrationStyle` is stored in project settings and used when a
narration request has no explicit style, so every chapter is written in the same voice.

## Pronunciation dictionary

`settings.pronunciation` is a list of `{ term, spoken, caseSensitive (false), wholeWord (true) }` ("Qi" → "chee").
The TTS worker replaces each term with its spoken form (`spokenText` in `packages/domain`, one pass, earlier then
longer match first) in the text it sends to the voice, for every provider; narration, subtitles and lettering keep the
written text. A segment's `text_sha256` is the hash of that spoken text, so the audio cache is keyed on what is said.
Saving a different dictionary re-hashes the project's segments (`rehashNarrationSegments`): only those whose spoken
text changed read as stale, and *Synthesize missing* or a production run's audio step re-voices just those. Project
templates carry the dictionary like any other setting, so a new project made from one starts with it.

## Narration QA

`POST /api/chapters/:id/narration/lint` (or `/api/projects/:projectId/narration/lint` for every chapter with
narration) runs the deterministic checks in `packages/domain/src/narration-lint.ts` at once, over the chapter's lines,
its panels in reading order (the video's shots) with their dialogue, and its current audio:

- repeated sentence openings (the same first two words three times within five sentences), and a flat rhythm (six
  or more sentences in a row of nearly the same length);
- a cast name said more than three times within five sentences;
- near-duplicate lines (word-bigram similarity of 0.7 or more);
- a line that restates its panel's dialogue (a shared run of five words, or most of the dialogue's content words);
- a chapter whose first or last line opens or ends like another chapter's;
- density: a shot carrying more than twice the words-per-panel target, three or more shots in a row with no
  narration (a line spanning shots covers them), and words per minute of the voiced audio more than 25% off the
  target runtime's (150 by default).

`semantic: true` also queues one `narration_lint` job per chapter for what counting cannot find: meaning repeated in
other words (within the chapter and against earlier chapters), a fact explained a third time, and a line that only
describes its frame. The prompt names lines `L1…Ln` with each line's frame (from its panel spec: beat, action,
composition, mood) and dialogue; earlier chapters go in as their summary and the first sentence of each line, nearest
first, within a 30,000-character budget, so a long project stays within context.

Findings are stored in `narration_findings` per chapter, language and source (`rule` or `ai`) with a fingerprint of
their kind, lines and related chapters. A run replaces its source's findings and returns how they compare with the
last run (`found`, `introduced`, `remaining`, `resolved`): a finding found again keeps its status (an ignored one stays
ignored, a fixed one reopens), one no longer found is removed. `GET /api/projects/:projectId/narration/findings`
lists them with counts by status, kind and chapter; `PATCH /api/narration-findings/:id` ignores or reopens one;
`GET /api/projects/:projectId/narration/density` gives words, words per shot, silent shots and words per minute per
chapter, and shot by shot for one chapter.

**Fix only what was flagged.** `POST /api/chapters/:id/narration/fix` with finding ids queues a `narration_fix` job
that sees every line for context but may rewrite only the flagged ones; an answer naming any other line has that
entry dropped. The job result is a list of `{ lineId, before, after }`; nothing is written yet. `POST
/api/chapters/:id/narration/fix/apply` applies all or some of them (a line edited since is skipped), marks the findings
fixed, re-segments the lines (sentences that did not change keep their audio), queues synthesis for just the changed
segments of lines that were voiced, re-runs the deterministic checks on the chapter and returns the comparison, and
with `recheck: true` queues the AI check again on the model the fix used. Silent stretches and pace need lines added or
the voice changed and are not offered for a rewrite.

**Audio check.** `audio: true` on the same routes also queues one `audio_check` job (no model, nothing spent) over the
voiced audio of the chapter, or of every voiced chapter. Each current segment's WAV is measured in 10 ms windows
(`analyseWav`, `packages/audio`): speech level (RMS of the windows above -45 dBFS, so pauses don't lower it), peak,
clipping (runs of three or more samples at full scale) and the longest silence between the first and last sound. The
rules (`audioFindings`, `packages/domain/src/narration-lint.ts`) flag a silent take (speech below -50 dBFS), clipping
(high from 20 ms), a stall inside a line (a pause over 1.5 s) and a line more than 6 dB louder or quieter than its
chapter's median. Each chapter's narration is also written as one WAV with its pauses and measured by ffmpeg's EBU R128
meter (`ebur128=peak=true`): integrated loudness, loudness range and true peak, in the job result and in the findings
response as `audio` (newest measurement per chapter); a chapter more than 3 LU from the others' median is flagged
(`audio_loudness`), since normalising the whole film to -14 LUFS leaves it out of step. Findings are stored with
source `audio`. They are fixed by a new take, not a rewrite: `POST /api/chapters/:id/narration/synthesize` with
`lineIds`, `onlyMissing: false` and `newTake: true` synthesizes those lines again even where the same text, voice and
speed are cached (local Kokoro gives the same take every time, so edit the line or change its speed there; a cloud
voice usually gives a new one). Run the check again to see them resolved.

## Story coverage

`POST /api/projects/:projectId/story/coverage` queues a `story_coverage` job against the applied story revision (the
one the newest applied analysis read; `storyRevisionId` picks another). The worker (`handlers/story-coverage.ts`)
splits the revision into paragraphs with their character offsets (`splitParagraphs` in
`packages/domain/src/coverage.ts`: blank lines, else line breaks, and anything over 2,400 characters cut at sentence
ends) and groups them into parts of at most 12,000 characters. Each part is one `story-coverage` request: the
paragraphs as `[P12] …` in `<story_content>`, and the plan as every chapter's key (`C3`), title and summary plus,
for the chapters around that part, their scenes (`C3.S2`) with summary and panel beats, within a 24,000-character
budget. Where a part falls is found from each chapter's source excerpt in the text, or by proportion when the
excerpts cannot be found. The answer weighs every paragraph 1–5 and names the scenes or chapters that tell it; an
answer missing a paragraph is sent back for repair (or, pasted, rejected with the missing keys).

From the map, `coverageFindings` reports:

- **left out** — paragraphs of weight 3 or more that nothing tells, consecutive ones joined into one span;
- **told twice** — a paragraph told in two or more chapters;
- **more or less room than its weight** — a chapter (and, when it points the other way, one of its scenes) whose
  share of the panels is 2.5 times its share of the story or less than 1/2.5 of it, the story share being each
  paragraph's weight × length split across what tells it. Shares under 2% of both are not judged.

The result keeps every finding with its source spans (offsets in the revision) and chapter and scene ids, each
chapter's share of the story, the panels and the narration words, and the paragraph map.
`GET /api/projects/:projectId/story/coverage` returns the newest report with an excerpt of each span, whether the
applied story or the plan (chapters, scenes, pages, panels) changed since, and any check still running. Paste mode asks
one question per part.

## Imported narration

A narration recorded outside OpenManga (another TTS, a voice actor) can replace synthesis. *Import recording* on the
Narration page sends one file for the chapter or the whole project (`POST /api/chapters/:id/narration/import` or
`/api/projects/:projectId/narration/import`, the file as the raw body, up to `IMPORT_MAX_UPLOAD_MB`) and queues one
`narration_import` job (one at a time per project, one attempt; the upload is deleted when it ends):

1. ffmpeg decodes the recording to 24 kHz mono, the narration's format.
2. The local Whisper service (`services/whisper`, compose profile `stt`, `WHISPER_URL`) transcribes it with word
   timings, streamed back as NDJSON. Measured on 8 CPU cores, `large-v3-turbo` int8 runs at ~0.55× real time and
   transcribes Bosnian almost word-perfectly.
3. The words are aligned to the segments' text in order (`alignSegments`, `packages/domain/src/narration-align.ts`):
   accents, case and punctuation are ignored, three-word phrases found once in both are anchors, and the words between
   anchors are aligned by edit distance with near misses, and two words heard as one (or one as two), counted as found.
4. Each segment with at least half its words found is cut from the recording (`pauseMs`, `packages/audio`): its end
   in the first pause (≥150 ms below -50 dBFS or near the quietest level) after its last word, its start in the last
   pause before its first word, so a breath or a stray word between two lines belongs to neither. The windows reach
   from the middle of one line's edge word to the middle of the next one's, because a recogniser often stretches a
   word over the silence beside it. Where the narrator ran two lines together there is no pause, and the cut takes the
   quietest 10 ms within 0.1 s of the word boundary (`quietestMs`). The take is trimmed like a synthesized one and
   becomes the segment's audio. A segment rewritten while the job ran is left alone. On a 25-minute Bosnian recording
   every word of the 14 written lines was found and every cut landed in silence or at a word boundary.

Segments not found keep their audio and are listed in the job result. An imported take (`audio_assets.provider =
'import'`, voice `imported`) is current while its text is: staleness ignores voice and speed for it, and "synthesize
missing" skips it; an explicit re-synthesis replaces it. One segment's take can also be uploaded directly
(`POST /api/narration-segments/:id/audio`, converted and trimmed, no recognition).

## Narration languages

Narration lines carry `language`, so a chapter can hold one track per language over the same artwork. The live
`narration` v6 template carries the target language with its coverage and length rules (word counts for Japanese,
Chinese and Thai are estimated at 2 characters per word). Every narration endpoint, synthesis, timeline,
readiness check and export accepts `language`, defaulting to the project language.
