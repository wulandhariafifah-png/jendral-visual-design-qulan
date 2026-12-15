# OpenManga answer formats detail — PanelCheck and project concepts/outlines

Full interfaces for PanelCheck, ProjectConcept, ProjectPremise and StoryOutline. Open when checking panel artwork against its cast, or turning an expert reply into a project, premise or outline.

Field comments give meaning, whether a field can be left out, its default and an `@example` value from *The Lamp at Vell*; the assembled complete-example JSON is omitted because it only repeats those `@example` values. Overview: `upstream/pr0h0__OpenManga/docs/ANSWER_FORMATS.md`.

## PanelCheck

Asked by **Check panel** — a consistency check of finished artwork against its cast. Attach the image.

```ts
/** A check of one generated panel image against the characters it was supposed to show. */
interface PanelCheck {
  /**
   * How many distinct people or human-like figures are visible, including background and partial figures. A count different from the expected cast marks the panel as a mismatch.
   * Between 0 and 100.
   * @example 2
   */
  peopleCount: number;
  /**
   * Names of the expected characters (as listed in the prompt) that are clearly in the image.
   * Optional — defaults to [] when left out.
   * @example ["Ines","Tomas"]
   */
  expectedCharactersPresent?: string[];
  /**
   * Names of the expected characters that are not in the image. Any entry marks the panel as a mismatch.
   * Optional — defaults to [] when left out.
   * @example []
   */
  missingCharacters?: string[];
  /**
   * How many visible people are not one of the expected characters. More than zero marks the panel as a mismatch.
   * Between 0 and 100.
   * Optional — defaults to 0 when left out.
   * @example 0
   */
  unexpectedPeople?: number;
  /**
   * true only when the image contains legible letters or words (signs, speech bubbles, captions, screens). Saved with the check.
   * Optional — defaults to false when left out.
   * @example false
   */
  readableText?: boolean;
  /**
   * Every clearly visible face, as a box in fractions of the image (0 to 1, from the top-left corner). Speech bubbles are moved off these boxes and their tails pointed at the speaker's face.
   * At most 30 items.
   * Optional — defaults to [] when left out.
   */
  faces?: {
    /**
     * The expected character whose face it is, as listed in the prompt, or unknown.
     * Optional — defaults to "unknown" when left out.
     * @example "Ines"
     */
    name?: string;
    /**
     * Left edge of the face box, as a fraction of the image width.
     * Between 0 and 1.
     * @example 0.18
     */
    x: number;
    /**
     * Top edge of the face box, as a fraction of the image height.
     * Between 0 and 1.
     * @example 0.12
     */
    y: number;
    /**
     * Width of the face box, as a fraction of the image width.
     * Between 0 and 1.
     * @example 0.16
     */
    width: number;
    /**
     * Height of the face box, as a fraction of the image height.
     * Between 0 and 1.
     * @example 0.2
     */
    height: number;
  }[];
  /**
   * One verdict per aspect the prompt lists under "Judge these aspects"; leave out every aspect it does not list. A failed aspect is flagged on the panel, or redrawn when the project says so.
   * Optional — defaults to {} when left out.
   */
  aspects?: {
    /**
     * Faces, hair, eyes and build match each expected character's appearance notes.
     * Optional — may be left out.
     */
    identity?: {
      /**
       * false only for a clear, visible mismatch; true when it matches or cannot be judged.
       * @example true
       */
      ok: boolean;
      /**
       * What is wrong, in a few words; empty when ok.
       * Optional — defaults to "" when left out.
       * @example ""
       */
      note?: string;
    };
    /**
     * Each expected character wears the clothes in their appearance notes.
     * Optional — may be left out.
     */
    outfit?: {
      /**
       * false only for a clear, visible mismatch; true when it matches or cannot be judged.
       * @example true
       */
      ok: boolean;
      /**
       * What is wrong, in a few words; empty when ok.
       * Optional — defaults to "" when left out.
       * @example ""
       */
      note?: string;
    };
    /**
     * The listed props are visible and look as described.
     * Optional — may be left out.
     */
    props?: {
      /**
       * false only for a clear, visible mismatch; true when it matches or cannot be judged.
       * @example true
       */
      ok: boolean;
      /**
       * What is wrong, in a few words; empty when ok.
       * Optional — defaults to "" when left out.
       * @example ""
       */
      note?: string;
    };
    /**
     * The setting matches the described location.
     * Optional — may be left out.
     */
    location?: {
      /**
       * false only for a clear, visible mismatch; true when it matches or cannot be judged.
       * @example true
       */
      ok: boolean;
      /**
       * What is wrong, in a few words; empty when ok.
       * Optional — defaults to "" when left out.
       * @example ""
       */
      note?: string;
    };
    /**
     * Faces show the expressions asked for, and the panel's emotion.
     * Optional — may be left out.
     */
    expression?: {
      /**
       * false only for a clear, visible mismatch; true when it matches or cannot be judged.
       * @example true
       */
      ok: boolean;
      /**
       * What is wrong, in a few words; empty when ok.
       * Optional — defaults to "" when left out.
       * @example ""
       */
      note?: string;
    };
    /**
     * The figures take the pose of the strict pose guide.
     * Optional — may be left out.
     */
    pose?: {
      /**
       * false only for a clear, visible mismatch; true when it matches or cannot be judged.
       * @example true
       */
      ok: boolean;
      /**
       * What is wrong, in a few words; empty when ok.
       * Optional — defaults to "" when left out.
       * @example ""
       */
      note?: string;
    };
    /**
     * The shot type and camera angle are the ones asked for.
     * Optional — may be left out.
     */
    framing?: {
      /**
       * false only for a clear, visible mismatch; true when it matches or cannot be judged.
       * @example true
       */
      ok: boolean;
      /**
       * What is wrong, in a few words; empty when ok.
       * Optional — defaults to "" when left out.
       * @example ""
       */
      note?: string;
    };
    /**
     * No extra, missing, fused or broken limbs, hands or fingers, and no melted faces.
     * Optional — may be left out.
     */
    anatomy?: {
      /**
       * false only for a clear, visible mismatch; true when it matches or cannot be judged.
       * @example true
       */
      ok: boolean;
      /**
       * What is wrong, in a few words; empty when ok.
       * Optional — defaults to "" when left out.
       * @example ""
       */
      note?: string;
    };
    /**
     * The drawing follows the described art style.
     * Optional — may be left out.
     */
    style?: {
      /**
       * false only for a clear, visible mismatch; true when it matches or cannot be judged.
       * @example true
       */
      ok: boolean;
      /**
       * What is wrong, in a few words; empty when ok.
       * Optional — defaults to "" when left out.
       * @example ""
       */
      note?: string;
    };
    /**
     * The colours follow the colour directive (for example black and white, or full colour).
     * Optional — may be left out.
     */
    palette?: {
      /**
       * false only for a clear, visible mismatch; true when it matches or cannot be judged.
       * @example true
       */
      ok: boolean;
      /**
       * What is wrong, in a few words; empty when ok.
       * Optional — defaults to "" when left out.
       * @example ""
       */
      note?: string;
    };
  };
  /**
   * Anything else worth noting. Saved with the check.
   * Optional — defaults to "" when left out.
   * @example "Tomas is partly hidden behind the door."
   */
  notes?: string;
}
```

## ProjectConcept

Asked by **New project** from an expert's reply — the concept as a title, premise and story idea.

```ts
/** A new project drawn from a concept in an expert's reply. You review it before the project is created. */
interface ProjectConcept {
  /**
   * The project's title.
   * Between 1 and 200 characters.
   * @example "The Lamp at Vell"
   */
  title: string;
  /**
   * One sentence: who wants what, and what stands in the way. The first line of the project description.
   * Between 1 and 300 characters.
   * @example "An engineer sent to close the last lighthouse finds its keeper will not leave."
   */
  logline: string;
  /**
   * A paragraph on the story: setting, main characters, the central conflict and its stakes, without the ending.
   * Between 1 and 4000 characters.
   * @example "Ines repairs lighthouses nobody visits. At Vell, the old keeper Tomas says the lamp turns by itself, and she has a week to shut it down before the storm season."
   */
  premise: string;
  /**
   * What kind of comic the project is.
   * Optional — defaults to "manhwa" when left out.
   * @example "manhwa"
   */
  projectType?: "manga" | "manhwa" | "webtoon" | "comic" | "illustrated_story";
  /**
   * How it is made: "comic" (pages of panels), "film" (16:9 shots for a narrated video) or "vertical" (a scrolling strip).
   * Optional — defaults to "comic" when left out.
   * @example "comic"
   */
  format?: "comic" | "film" | "vertical";
  /**
   * The concept written out as a story idea, as much as the reply gives. Saved as the project's first story revision, to analyse or develop further.
   * Between 1 and 20000 characters.
   * @example "Ines arrives at Vell to close the light. Tomas refuses to leave. On the third night she stays awake and sees the lamp turn on its own."
   */
  storyIdea: string;
}
```

## ProjectPremise

Asked by **Use as premise** from an expert's reply — a logline and premise for the project description.

```ts
/** A replacement premise for the project, from an expert's reply. It becomes the project description. */
interface ProjectPremise {
  /**
   * One sentence: who wants what, and what stands in the way.
   * Between 1 and 300 characters.
   * @example "An engineer sent to close the last lighthouse finds its keeper will not leave."
   */
  logline: string;
  /**
   * A paragraph on the story: setting, main characters, the central conflict and its stakes, without the ending.
   * Between 1 and 4000 characters.
   * @example "Ines has a week to shut down Vell Light before the storm season, and Tomas has kept it for forty years."
   */
  premise: string;
}
```

## StoryOutline

Asked by **Save as outline** from an expert's reply — the chapters, saved as an outline story revision.

```ts
/** An outline from an expert's reply, chapter by chapter. Saved as a new story revision of kind outline. */
interface StoryOutline {
  /**
   * A title for the outline revision. Empty for none.
   * At most 200 characters.
   * Optional — defaults to "" when left out.
   * @example "Three-act outline"
   */
  title?: string;
  /**
   * The chapters in story order; at least one.
   * Between 1 and 100 items.
   */
  chapters: {
    /**
     * The chapter's title.
     * Between 1 and 200 characters.
     * @example "Arrival at Vell"
     */
    title: string;
    /**
     * What happens in the chapter.
     * Between 1 and 4000 characters.
     * @example "Ines reaches Vell and meets Tomas, who refuses to leave; she agrees to stay until the storm passes."
     */
    summary: string;
  }[];
}
```
