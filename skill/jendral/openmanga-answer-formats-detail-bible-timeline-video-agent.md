# OpenManga answer formats detail — bible, timeline, lettering, video edits, continuity and agent

Full interfaces for BibleExtraction, TimelineExtraction, LetteringTranslation, VideoEditPlan, ContinuityReport, AgentPlan and AgentStep. Open for bible/timeline extraction, lettering translation, video edit plans, continuity checks, or project-agent plan/step answers.

Field comments give meaning, whether a field can be left out, its default and an `@example` value from *The Lamp at Vell*; the assembled complete-example JSON is omitted because it only repeats those `@example` values. Overview: `upstream/pr0h0__OpenManga/docs/ANSWER_FORMATS.md`.

## BibleExtraction

Asked by **Extract bible from story** — proposes story bible facts and character states from the chapters, for review.

```ts
/** A proposed story bible: facts and character states for the user to review. Nothing is saved until applied. */
interface BibleExtraction {
  /**
   * Statements of canon, one per item. Empty when there is nothing to add.
   * At most 300 items.
   * Optional — defaults to [] when left out.
   */
  facts?: {
    /**
     * What the fact is about: character, relationship, power, organisation, place, object, term or rule.
     * @example "character"
     */
    kind: "character" | "relationship" | "power" | "organisation" | "place" | "object" | "term" | "rule";
    /**
     * Who or what it is about, by name as in the project; empty for a rule of the whole story.
     * At most 200 characters.
     * Optional — defaults to "" when left out.
     * @example "Tomas"
     */
    subject?: string;
    /**
     * The fact, short and specific.
     * Between 1 and 1000 characters.
     * @example "Has kept the light for forty years and never left the island."
     */
    text: string;
    /**
     * First chapter it holds in (a number); null or left out for from the start.
     * Optional — may be left out.
     * @example 1
     */
    fromChapter?: number | null;
    /**
     * Last chapter it holds in; null or left out for to the end.
     * Optional — may be left out.
     * @example null
     */
    untilChapter?: number | null;
    /**
     * True only for a hard rule that later steps must never break.
     * Optional — defaults to false when left out.
     * @example true
     */
    fixed?: boolean;
    /**
     * True when it can be seen in a picture, so it reaches image prompts too.
     * Optional — defaults to false when left out.
     * @example false
     */
    visual?: boolean;
  }[];
  /**
   * How each character stands from a point of the story on, one item per change.
   * At most 300 items.
   * Optional — defaults to [] when left out.
   */
  states?: {
    /**
     * The character's name exactly as in the project.
     * Between 1 and 200 characters.
     * @example "Ines"
     */
    character: string;
    /**
     * injury, look, outfit, item, location, rank, knowledge or other. A later look, outfit, location or rank replaces the earlier one; the others hold until untilChapter.
     * @example "item"
     */
    kind: "injury" | "look" | "outfit" | "item" | "location" | "rank" | "knowledge" | "other";
    /**
     * The state.
     * Between 1 and 1000 characters.
     * @example "Carries her weather notebook everywhere."
     */
    text: string;
    /**
     * Chapter number it starts in; null or left out for from the start.
     * Optional — may be left out.
     * @example 1
     */
    fromChapter?: number | null;
    /**
     * Scene number within that chapter (from 1) when it starts part-way through; null or left out otherwise.
     * Optional — may be left out.
     * @example null
     */
    fromScene?: number | null;
    /**
     * Last chapter it holds in; null or left out for to the end.
     * Optional — may be left out.
     * @example null
     */
    untilChapter?: number | null;
    /**
     * For an outfit: the name of one of the character's outfits, when one matches. Null or left out otherwise.
     * Optional — may be left out.
     * @example null
     */
    outfit?: string | null;
  }[];
}
```

## TimelineExtraction

Asked by **Extract timeline from story** — proposes the story's events in story-time order, with dates and births, for review.

```ts
/** A proposed story timeline for the user to review, in story-time order. Nothing is saved until applied. */
interface TimelineExtraction {
  /**
   * Events in the order they happen in the story world (a flashback where it happened), one per item.
   * At most 300 items.
   * Optional — defaults to [] when left out.
   */
  events?: {
    /**
     * event, or birth for the event that gives a character's age.
     * Optional — defaults to "event" when left out.
     * @example "event"
     */
    kind: "event" | "birth";
    /**
     * What happens, short.
     * Between 1 and 200 characters.
     * @example "Ines arrives at Vell"
     */
    title: string;
    /**
     * More detail, optional.
     * At most 1000 characters.
     * Optional — defaults to "" when left out.
     * @example "The supply boat leaves her on the jetty in the storm."
     */
    description?: string;
    /**
     * How the story names the moment, in its words; empty when it gives none.
     * At most 120 characters.
     * Optional — defaults to "" when left out.
     * @example "Autumn, year 3"
     */
    when?: string;
    /**
     * A story-day number on one scale for the whole story (later = larger; fractions for hours), or null when the text does not let you work it out.
     * Optional — may be left out.
     * @example 0
     */
    day?: number | null;
    /**
     * Number of the chapter that tells it; null for events only mentioned.
     * Optional — may be left out.
     * @example 1
     */
    chapter?: number | null;
    /**
     * Scene number within that chapter (from 1), when clearly split into scenes; else null.
     * Optional — may be left out.
     * @example null
     */
    scene?: number | null;
    /**
     * Who takes part, by name exactly as in the project.
     * At most 30 items.
     * Optional — defaults to [] when left out.
     * @example ["Ines","Tomas"]
     */
    characters?: string[];
  }[];
}
```

## LetteringTranslation

Asked by **Translate lettering** — a chapter's speech bubbles and captions in another language, for a translated edition.

```ts
/** A chapter's lettering in another language, for a translated edition of the same art. */
interface LetteringTranslation {
  /**
   * Every line you were given, translated, each with its ref unchanged.
   * Between 1 and 1000 items.
   */
  lines: {
    /**
     * The ref the line was given (d1, c2…).
     * Between 1 and 20 characters.
     * @example "d1"
     */
    ref: string;
    /**
     * The translated text, about as long as the original and within its maxChars.
     * Between 1 and 1000 characters.
     * @example "¡Ya basta, Tomás!"
     */
    text: string;
  }[];
}
```

## VideoEditPlan

Asked by **Timing → Edit in words** — your instruction about the video as timeline edits, shown as a list to tick, change or reject.

```ts
/** Timeline edits for an editor's instruction about the video, shown for review before any is applied. */
interface VideoEditPlan {
  /**
   * One or two sentences on what the edits do, or why the instruction cannot be done.
   * At most 500 characters.
   * Optional — defaults to "" when left out.
   * @example "Chapter 4 runs faster: its pauses are capped at 600 ms."
   */
  summary?: string;
  /**
   * The smallest set of edits that does what the instruction asks. Empty when it cannot be done.
   * At most 60 items.
   */
  ops: {
    /**
     * pauses, holds, shot, card or scene_fades.
     * @example "pauses"
     */
    op: "pauses" | "holds" | "shot" | "card" | "scene_fades";
    /**
     * pauses, holds, a chapter card: the chapter number. null = the whole video.
     * Optional — defaults to null when left out.
     * @example 4
     */
    chapter?: number | null;
    /**
     * pauses: the longest a pause may be, in ms.
     * Optional — defaults to null when left out.
     * @example 600
     */
    maxPauseMs?: number | null;
    /**
     * pauses: multiply every pause by this (0.7 = 30% shorter).
     * Optional — defaults to null when left out.
     * @example null
     */
    pauseScale?: number | null;
    /**
     * holds: each shot's own minimum hold in ms; null puts them back to the export's.
     * Optional — defaults to null when left out.
     * @example null
     */
    holdMs?: number | null;
    /**
     * shot: the panel's ref, exactly as in the data.
     * Optional — defaults to null when left out.
     * @example null
     */
    panel?: string | null;
    /**
     * shot: true leaves the panel out of the video, false plays it.
     * Optional — defaults to null when left out.
     * @example null
     */
    disabled?: boolean | null;
    /**
     * shot: the camera move (auto, static, pan-left, pan-right, pan-up, pan-down, push-in, pull-out).
     * Optional — defaults to null when left out.
     * @example null
     */
    motion?: "auto" | "static" | "pan-left" | "pan-right" | "pan-up" | "pan-down" | "push-in" | "pull-out" | null;
    /**
     * shot: auto, on or off.
     * Optional — defaults to null when left out.
     * @example null
     */
    fade?: "auto" | "on" | "off" | null;
    /**
     * card: intro, outro or chapter.
     * Optional — defaults to null when left out.
     * @example null
     */
    card?: "intro" | "outro" | "chapter" | null;
    /**
     * card: its title; null removes the card.
     * Optional — defaults to null when left out.
     * @example null
     */
    title?: string | null;
    /**
     * card: a line under the title.
     * Optional — defaults to null when left out.
     * @example null
     */
    subtitle?: string | null;
    /**
     * card: how long it holds, 1 to 15.
     * Optional — defaults to null when left out.
     * @example null
     */
    seconds?: number | null;
    /**
     * scene_fades: true fades to black at scene breaks.
     * Optional — defaults to null when left out.
     * @example null
     */
    on?: boolean | null;
  }[];
}
```

## ContinuityReport

Asked by **Check continuity** — contradictions in one chapter against the story bible and its neighbours, and a verdict per fixed rule.

```ts
/** Contradictions found in one chapter, and a verdict for each fixed rule of the story bible. */
interface ContinuityReport {
  /**
   * Each contradiction with the bible or a neighbouring chapter. Empty when there is none.
   * At most 200 items.
   * Optional — defaults to [] when left out.
   */
  findings?: {
    /**
     * high (breaks a fixed rule, or plainly wrong), medium (likely wrong) or low (doubtful or minor).
     * @example "high"
     */
    severity: "high" | "medium" | "low";
    /**
     * One sentence naming who and what is wrong.
     * Between 1 and 1000 characters.
     * @example "Tomas lights the lamp with a match, but the bible says the lamp is electric."
     */
    message: string;
    /**
     * The panel (p<page>.<panel>) or narration line (n<number>) ref from the prompt, 'scene N', or 'chapter'.
     * At most 40 characters.
     * Optional — defaults to "chapter" when left out.
     * @example "p2.3"
     */
    where?: string;
    /**
     * The offending beat, line or dialogue, short and verbatim.
     * At most 1000 characters.
     * Optional — defaults to "" when left out.
     * @example "Tomas strikes a match."
     */
    quote?: string;
    /**
     * The bible ref it contradicts (R1, F2, S4), or null for a neighbouring chapter.
     * Optional — defaults to null when left out.
     * @example "R1"
     */
    against?: string | null;
    /**
     * That bible entry's text, or what the neighbouring chapter says.
     * At most 1000 characters.
     * Optional — defaults to "" when left out.
     * @example "(rule) The lamp is electric."
     */
    evidence?: string;
  }[];
  /**
   * One verdict per fixed rule (R<n>) of the prompt.
   * At most 200 items.
   * Optional — defaults to [] when left out.
   */
  rules?: {
    /**
     * The fixed rule's ref.
     * Between 1 and 40 characters.
     * @example "R1"
     */
    rule: string;
    /**
     * fail (broken here), warn (may be broken) or pass (holds, or does not come up).
     * @example "fail"
     */
    verdict: "pass" | "warn" | "fail";
    /**
     * Why, in one short sentence, for warn and fail.
     * At most 1000 characters.
     * Optional — defaults to "" when left out.
     * @example "Panel p2.3 shows a match."
     */
    note?: string;
  }[];
}
```

## AgentPlan

Asked by **Agent → Start** — the project agent's plan for your goal, shown for approval before anything runs.

```ts
/** Your plan for the goal you were given, shown to the user to approve before anything runs. */
interface AgentPlan {
  /**
   * What you will do and what you will leave alone, in two or three sentences.
   * Between 1 and 2000 characters.
   * @example "Read the project's health and narration findings, then rewrite the repeated narration lines. The art is left as it is."
   */
  summary: string;
  /**
   * The steps in order, at most 20.
   * Between 1 and 20 items.
   */
  steps: {
    /**
     * One step, as the user should read it.
     * Between 1 and 300 characters.
     * @example "Find the repeated narration lines"
     */
    title: string;
    /**
     * The tools this step will call, by the names in the catalogue.
     * At most 10 items.
     * Optional — defaults to [] when left out.
     * @example ["get_narration_qa","propose_narration_fix"]
     */
    tools?: string[];
  }[];
  /**
   * What the plan will cost in provider credits, or null when nothing is spent.
   * Optional — defaults to null when left out.
   * @example 0.4
   */
  estimatedCostUsd?: number | null;
  /**
   * What could go wrong or needs the user's attention; empty when nothing does.
   * At most 1000 characters.
   * Optional — defaults to "" when left out.
   * @example ""
   */
  risks?: string;
}
```

## AgentStep

Asked by **Agent**, once per step of an approved plan — the next tool call, or done with a summary.

```ts
/** Your next move toward the goal: one tool call, or done. */
interface AgentStep {
  /**
   * Why this is the next step, in a sentence or two. The user sees it.
   * At most 2000 characters.
   * Optional — defaults to "" when left out.
   * @example "The plan starts from the health report."
   */
  thought?: string;
  /**
   * The one tool to call now, or null when you are done.
   * Optional — defaults to null when left out.
   */
  action?: {
    /**
     * A tool name from the catalogue, or describe_tools.
     * Between 1 and 80 characters.
     * @example "get_project_health"
     */
    tool: string;
    /**
     * The tool's arguments, matching its input schema.
     * Optional — defaults to {} when left out.
     * @example {"projectId":"1b2c3d4e-0000-4000-8000-000000000000"}
     */
    arguments?: Record<string, unknown>;
  } | null;
  /**
   * true when the goal is reached or cannot go further; then leave action null.
   * Optional — defaults to false when left out.
   * @example false
   */
  done?: boolean;
  /**
   * When done: what was done and what is left for the user. Otherwise empty.
   * At most 4000 characters.
   * Optional — defaults to "" when left out.
   * @example ""
   */
  summary?: string;
}
```
