# OpenManga answer formats detail — panel prompts, narration, coverage and social/YouTube copy

Full interfaces for PanelPromptDraft, NarrationDraft, NarrationLintReport, NarrationFix, StoryCoverageMap, NarrationRetime, SocialCopy and YoutubePackage. Open for page-prompt, narration, coverage, retiming, repurposing or YouTube-package answers.

Field comments give meaning, whether a field can be left out, its default and an `@example` value from *The Lamp at Vell*; the assembled complete-example JSON is omitted because it only repeats those `@example` values. Overview: `upstream/pr0h0__OpenManga/docs/ANSWER_FORMATS.md`.

## PanelPromptDraft

Asked by **Prepare page prompts** — per-panel prompt text for the image model.

```ts
/** Image-prompt sections written for each panel of a page, from the panel's planned data. */
interface PanelPromptDraft {
  /**
   * One entry per panel of the page.
   */
  panels: {
    /**
     * The id of the panel this entry is for, copied from the panels in the prompt. Entries with an unknown id are ignored.
     * @example "3f2b8c1e-7a4d-4e0b-9c6a-1d5e8f2a7b90"
     */
    panelId: string;
    /**
     * The story moment in one sentence. Used as the panel's intent in the image prompt, in place of the beat.
     * Optional — defaults to "" when left out.
     * @example "Ines arrives and sees the lighthouse she has come to shut down."
     */
    intent?: string;
    /**
     * One visible physical action per character, at its clearest instant. Used in place of the spec's action.
     * Optional — defaults to "" when left out.
     * @example "Ines stands at the end of the jetty, head tipped back, one hand holding her hat on."
     */
    action?: string;
    /**
     * Face and body language that show the emotion.
     * Optional — defaults to "" when left out.
     * @example "narrowed eyes, mouth set, shoulders hunched against the wind"
     */
    expression?: string;
    /**
     * The focal subject, where it sits in the frame, depth and what leads the eye. Used in place of the spec's composition.
     * Optional — defaults to "" when left out.
     * @example "Ines small in the lower left; the jetty leads the eye to the tower on the right"
     */
    composition?: string;
    /**
     * The light source, its direction and colour temperature. Used in place of the spec's lighting.
     * Optional — defaults to "" when left out.
     * @example "cold overcast daylight from the left, soft shadows"
     */
    lighting?: string;
    /**
     * Only facts that must visibly carry over, one per item. Added to the image prompt's continuity list.
     * Optional — defaults to [] when left out.
     * @example ["coat buttoned and dry","notebook in her coat pocket"]
     */
    continuity?: string[];
  }[];
}
```

## NarrationDraft

Asked by **Generate narration** — the narrator's lines, tied to panels.

```ts
/** Voice-over narration for a chapter, each line tied to the panel it is read over. */
interface NarrationDraft {
  /**
   * The narration lines in reading order. At least 90% of the chapter's panels must have a line with their panelId, and the total word count must reach at least 70% of (number of panels x the words per panel the prompt asks for); otherwise the answer is sent back for repair.
   */
  lines: {
    /**
     * The spoken line: 1-3 sentences, in the target language, with no labels or markup.
     * At least 1 characters.
     * @example "The boat was already turning for home when Ines looked up and saw the light at Vell, burning in broad daylight."
     */
    text: string;
    /**
     * The id of the panel this line is read over. Must be one of the panel ids listed in the prompt.
     * At least 1 characters.
     * @example "panel-1"
     */
    panelId: string;
  }[];
}
```

## NarrationLintReport

Asked by **Narration QA → Check with AI** — meaning repeated, facts explained again and lines that only describe the frame.

```ts
/** Problems a listener would notice in one chapter's narration. An empty findings list is a good answer. */
interface NarrationLintReport {
  /**
   * Each problem found, worst first. Report only real problems, not style preferences or deliberate refrains.
   * At most 60 items.
   */
  findings: {
    /**
     * repeated_meaning: lines of this chapter that say the same thing in other words; cross_chapter_repeat: a line that re-tells what an earlier chapter's narration told; fact_overexplained: a fact explained again after the listener has heard it twice; describes_frame: a line that only describes what its frame already shows.
     * @example "repeated_meaning"
     */
    type: "repeated_meaning" | "cross_chapter_repeat" | "fact_overexplained" | "describes_frame";
    /**
     * The keys of the lines involved (L1, L2, … as the prompt lists them), the line that should change first.
     * Between 1 and 12 items.
     * @example ["L7","L3"]
     */
    lines: string[];
    /**
     * For cross_chapter_repeat and fact_overexplained: the numbers of the earlier chapters that already said it.
     * At most 10 items.
     * Optional — defaults to [] when left out.
     * @example []
     */
    relatedChapters?: number[];
    /**
     * How much the listener would notice: low, medium or high.
     * Optional — defaults to "medium" when left out.
     * @example "medium"
     */
    severity?: "low" | "medium" | "high";
    /**
     * One or two sentences a writer can act on: what repeats or what the frame already shows.
     * Between 1 and 600 characters.
     * @example "L7 tells again that Tomas never left the light, which L3 already said in nearly the same way."
     */
    explanation: string;
  }[];
}
```

## NarrationFix

Asked by **Narration QA → Fix flagged** — rewrites of the flagged lines only, shown as a diff before applying.

```ts
/** Rewrites of the flagged narration lines only. Every line left out stays exactly as it is. */
interface NarrationFix {
  /**
   * One entry per flagged line you rewrite. Lines no finding names are refused.
   * At most 200 items.
   */
  lines: {
    /**
     * The key of the flagged line (L1, L2, …) as the prompt lists it.
     * At least 1 characters.
     * @example "L7"
     */
    line: string;
    /**
     * The new line: same meaning, facts, names, tense and roughly the same length, without the problem.
     * Between 1 and 4000 characters.
     * @example "By the time the storm reached Vell, the lamp was the only light left on the coast."
     */
    text: string;
  }[];
}
```

## StoryCoverageMap

Asked by **Story → Check coverage**, one question per part of the source — which scenes tell each paragraph, and its weight.

```ts
/** How the adaptation's plan covers one part of the source story, paragraph by paragraph. */
interface StoryCoverageMap {
  /**
   * One entry for EVERY paragraph of the part, by its key; an answer missing any is sent back.
   */
  paragraphs: {
    /**
     * The paragraph's key as the prompt numbers it (P1, P2, …).
     * At least 1 characters.
     * @example "P12"
     */
    paragraph: string;
    /**
     * How much the paragraph matters to the story: 1 (texture that could go) to 5 (a turning point it needs).
     * Between 1 and 5.
     * @example 4
     */
    weight: number;
    /**
     * The keys of the scenes that tell what the paragraph tells (C2.S1), or a chapter key (C2) when that chapter tells it but its scenes are not listed. Empty when nothing in the plan tells it; more than one only when the plan really tells it twice.
     * At most 12 items.
     * Optional — defaults to [] when left out.
     * @example ["C2.S1"]
     */
    coveredBy?: string[];
  }[];
}
```

## NarrationRetime

Asked by **Timing: trim or expand narration** — the lines you picked in a chapter's Timing view, rewritten to their word budgets.

```ts
/** The narration lines you were given, each rewritten to its word budget. Only these lines change. */
interface NarrationRetime {
  /**
   * One entry per line you were given, in the same order.
   * Between 1 and 200 items.
   */
  lines: {
    /**
     * The line's id, exactly as given.
     * At least 1 characters.
     * @example "line-1"
     */
    lineId: string;
    /**
     * The rewritten line: the same meaning, voice and facts, close to its word budget (within about 15%).
     * Between 1 and 4000 characters.
     * @example "The lamp turned at three in the morning, and Ines wrote the hour down."
     */
    text: string;
  }[];
}
```

## SocialCopy

Asked by **Repurpose → Write titles and captions** — a social title and caption for each Short, trailer, teaser, carousel and quote image of the plan.

```ts
/** A social title and caption for each piece of the repurposing plan you were given, matched by id, and a spoken hook for each video. */
interface SocialCopy {
  /**
   * One entry per item you were given.
   * Between 1 and 40 items.
   */
  items: {
    /**
     * The item's id, exactly as given.
     * Between 1 and 40 characters.
     * @example "short-1"
     */
    id: string;
    /**
     * A short, curious title for the post (under 100 characters).
     * Between 1 and 150 characters.
     * @example "She came to switch off the last lamp"
     */
    title: string;
    /**
     * The post caption: a hook line, one or two lines about this moment without spoiling the ending, and a few hashtags.
     * Between 1 and 2200 characters.
     * @example "The keeper at Vell says the lamp turns by itself. Ines stays up to see. #lighthouse #mystery #comics"
     */
    caption: string;
    /**
     * Shorts, trailers and teasers only: one spoken line (at most fifteen words) the narrator says before the first shot, a question or striking claim from this item's narration, no hashtags or emoji. Leave it out for carousels and quote images.
     * At most 200 characters.
     * Optional — may be left out.
     * @example "Why does the lamp still turn when nobody has climbed the stairs in years?"
     */
    hook?: string;
  }[];
}
```

## YoutubePackage

Asked by **Write YouTube package** — titles, description, tags, a pinned comment and thumbnail headlines.

```ts
/** Text for publishing the narrated video on YouTube. Saved on the project and editable afterwards. */
interface YoutubePackage {
  /**
   * Title options, strongest first, each under 100 characters.
   * Between 1 and 8 items.
   * @example ["The Keeper Who Never Left the Light","She Came to Fix the Lamp. The Lamp Had Other Plans."]
   */
  titles: string[];
  /**
   * The video description: a hook, what the story is about without spoiling the ending, and a line inviting viewers to continue. Chapter timestamps are added by the app, so leave them out.
   * Between 1 and 4500 characters.
   * @example "An engineer sent to shut down the last lighthouse at Vell finds its old keeper still on duty…"
   */
  description: string;
  /**
   * Search tags, most specific first.
   * At most 30 items.
   * Optional — defaults to [] when left out.
   * @example ["lighthouse story","narrated comic","mystery"]
   */
  tags?: string[];
  /**
   * A comment to pin under the video, usually a question that invites replies. Empty for none.
   * Optional — defaults to "" when left out.
   * @example "Would you have stayed with Tomas, or taken the last boat?"
   */
  pinnedComment?: string;
  /**
   * Short thumbnail headlines (two to five words) to choose from.
   * At most 8 items.
   * Optional — defaults to [] when left out.
   * @example ["HE NEVER LEFT","THE LAST KEEPER"]
   */
  thumbnailHeadlines?: string[];
}
```
