# OpenManga answer formats detail — story rewrite, ad script, chapter and scene planning

Full interfaces for StoryRewrite, AdScript, ChapterOutline and ScenePages. Open when rewriting a story, writing an ad script, planning a chapter's scenes, or planning a scene's pages/panels (including film shots and vertical-strip height/seam).

Field comments give meaning, whether a field can be left out, its default and an `@example` value from *The Lamp at Vell*; the assembled complete-example JSON is omitted because it only repeats those `@example` values. Overview: `upstream/pr0h0__OpenManga/docs/ANSWER_FORMATS.md`.

## StoryRewrite

Asked by **Rewrite story** — returns a rewritten story following your instruction.

```ts
/** A rewritten version of the story, following the editor's instruction. */
interface StoryRewrite {
  /**
   * The full rewritten story text. It is saved as a new revision of the story.
   * At least 1 characters.
   * @example "The supply boat left Ines on the jetty at Vell just as the wind turned. Up on the point, the lamp was already lit."
   */
  content: string;
  /**
   * A short note on what was changed. Returned with the result; not part of the story.
   * Optional — defaults to "" when left out.
   * @example "Tightened the opening and moved the storm warning earlier."
   */
  notes?: string;
}
```

## AdScript

Asked by **Write ad script** — the ad's script from its brief, saved as the project's story.

```ts
/** An ad's script, written from its brief, saved as the project's story. */
interface AdScript {
  /**
   * A short working title for the ad.
   * Between 1 and 200 characters.
   * @example "The Lamp That Never Sleeps"
   */
  title: string;
  /**
   * The script, scene by scene: what the viewer sees, what the voiceover says and any text on screen, timed to the brief's length (about 2.5 spoken words a second). It is saved as a new revision of the story.
   * At least 1 characters.
   * @example "SCENE 1 (0-5 s)\nVISUAL: A storm hits a dark coast; one lighthouse beam cuts through.\nVOICEOVER: Some lights never go out.\nON SCREEN: VELL LAMPWORKS"
   */
  content: string;
  /**
   * A short note for the user: claims to check, choices made. Not part of the script.
   * Optional — defaults to "" when left out.
   * @example "Check the 10-year warranty claim."
   */
  notes?: string;
}
```

## ChapterOutline

Asked by **Plan chapter**, first question — the chapter's scenes, before any pages.

```ts
/** One chapter broken into scenes, without pages yet; each scene's pages are planned in a later step. */
interface ChapterOutline {
  /**
   * What happens in the chapter. Replaces the chapter's summary when not empty.
   * Optional — defaults to "" when left out.
   * @example "Ines reaches Vell and meets Tomas, who refuses to leave; she agrees to stay until the storm passes."
   */
  chapterSummary?: string;
  /**
   * How things stand when the chapter opens.
   * Optional — defaults to "" when left out.
   * @example "Ines is on her way to close the light; Tomas is alone at Vell."
   */
  openingState?: string;
  /**
   * How things stand when the chapter ends. The next chapter's planning receives it.
   * Optional — defaults to "" when left out.
   * @example "Ines and Tomas are shut in the tower together as the storm starts."
   */
  closingState?: string;
  /**
   * How characters have changed by the end of the chapter, one per item. The next chapter's planning receives them.
   * Optional — defaults to [] when left out.
   * @example ["Ines: coat soaked through","Tomas: has read the closure order"]
   */
  characterStateChanges?: string[];
  /**
   * How places have changed by the end of the chapter, one per item.
   * Optional — defaults to [] when left out.
   * @example ["Vell Light: storm shutters closed"]
   */
  locationStateChanges?: string[];
  /**
   * Facts the reader learns in this chapter, one per item. The next chapter's planning receives them.
   * Optional — defaults to [] when left out.
   * @example ["Tomas has kept the light for forty years"]
   */
  revealedFacts?: string[];
  /**
   * The chapter's scenes in story order; at least one. Each becomes a scene of the chapter.
   * At least 1 items.
   */
  scenes: {
    /**
     * A short title for the scene. The page-planning step names the scene it plans by this title.
     * @example "Arrival at Vell"
     */
    title: string;
    /**
     * What happens in the scene.
     * Optional — defaults to "" when left out.
     * @example "Ines climbs from the jetty to the lighthouse and meets Tomas at the door."
     */
    summary?: string;
    /**
     * The key of the place the scene happens in. Must match a location key from the prompt's project data.
     * Optional — defaults to "" when left out.
     * @example "vell"
     */
    locationKey?: string;
    /**
     * Time of day.
     * Optional — defaults to "" when left out.
     * @example "late afternoon"
     */
    time?: string;
    /**
     * The weather in the scene.
     * Optional — defaults to "" when left out.
     * @example "rising wind, low grey cloud"
     */
    weather?: string;
    /**
     * Keys of the characters present. Each must match a character key from the prompt's project data.
     * Optional — defaults to [] when left out.
     * @example ["ines","tomas"]
     */
    characterKeys?: string[];
    /**
     * What the scene does for the story.
     * Optional — defaults to "" when left out.
     * @example "set up the conflict between Ines and Tomas"
     */
    purpose?: string;
    /**
     * How the scene opens.
     * Optional — defaults to "" when left out.
     * @example "Ines alone on the jetty as the boat leaves"
     */
    opening?: string;
    /**
     * How the scene develops.
     * Optional — defaults to "" when left out.
     * @example "she climbs to the tower; Tomas opens the door but blocks it"
     */
    progression?: string;
    /**
     * The scene's high point.
     * Optional — defaults to "" when left out.
     * @example "Tomas tears up the closure order"
     */
    climax?: string;
    /**
     * How the scene ends.
     * Optional — defaults to "" when left out.
     * @example "he steps aside to let her in out of the rain"
     */
    ending?: string;
    /**
     * Things that must stay consistent through the scene, one per item.
     * Optional — defaults to [] when left out.
     * @example ["Ines carries her notebook in her coat pocket"]
     */
    continuityNotes?: string[];
    /**
     * Continuity facts at the start of the scene, keyed by who or what they are about.
     * Optional — defaults to {} when left out.
     * @example {"ines":"dry, coat buttoned","tomas":"in shirtsleeves"}
     */
    initialState?: Record<string, string>;
    /**
     * Continuity facts at the end of the scene, keyed by who or what they are about.
     * Optional — defaults to {} when left out.
     * @example {"ines":"soaked through","tomas":"holding the torn order"}
     */
    finalState?: Record<string, string>;
    /**
     * What changed during the scene, one per item, written as "who: what changed".
     * Optional — defaults to [] when left out.
     * @example ["Ines: coat soaked through"]
     */
    continuityDeltas?: string[];
    /**
     * The scene's beats in order, one per item. Each is saved as a story beat of the scene.
     * Optional — defaults to [] when left out.
     * @example ["the boat leaves","Tomas blocks the door","the order is torn up"]
     */
    beats?: string[];
  }[];
}
```

## ScenePages

Asked by **Plan chapter**, one question per scene — that scene's pages and panels. For a film project these are shots, for a vertical strip one panel per page with height and seam.

```ts
/** The pages of one scene, each with its panels, panel specs and lettering. */
interface ScenePages {
  /**
   * The scene's pages in reading order; at least one.
   * At least 1 items.
   */
  pages: {
    /**
     * What the page does for the story.
     * Optional — defaults to "" when left out.
     * @example "introduce Vell Light and Ines's arrival"
     */
    purpose?: string;
    /**
     * How fast the page reads.
     * Optional — defaults to "" when left out.
     * @example "slow, lingering"
     */
    pacing?: string;
    /**
     * What the page should make the reader look at.
     * Optional — defaults to "" when left out.
     * @example "the lighthouse against the sky"
     */
    visualEmphasis?: string;
    /**
     * What pulls the reader on to the next page.
     * Optional — defaults to "" when left out.
     * @example "a figure watching from the lantern room"
     */
    pageTurnHook?: string;
    /**
     * One of the layout template keys the prompt lists, with the same number of panels as this page. If it does not fit, a default layout for that panel count is used. Film and vertical projects always use "full-page".
     * Optional — defaults to "" when left out.
     * @example "full-page"
     */
    layoutTemplate?: string;
    /**
     * The page's panels in reading order, 1 to 5.
     * Between 1 and 5 items.
     */
    panels: {
      /**
       * What the panel shows. It is saved as the panel's spec and drives its image prompt.
       */
      spec: {
        /**
         * The single moment the panel shows, as one visible action. Stored as the panel's story beat.
         * @example "Ines looks up at the lighthouse from the end of the jetty."
         */
        beat: string;
        /**
         * How much of the scene the frame takes in, from very wide to a detail.
         * Optional — defaults to "medium" when left out.
         * @example "wide"
         */
        shotType: "extreme-wide" | "wide" | "full" | "medium" | "medium-close" | "close" | "extreme-close" | "insert";
        /**
         * Where the camera looks from.
         * Optional — defaults to "eye-level" when left out.
         * @example "low"
         */
        cameraAngle: "eye-level" | "low" | "high" | "birds-eye" | "worms-eye" | "over-shoulder" | "dutch" | "pov";
        /**
         * Exactly the characters visible in the panel. Characters that cannot be matched to the cast are dropped.
         * Optional — defaults to [] when left out.
         */
        characters?: {
          /**
           * The character's key (or id) from the prompt's project data.
           * @example "ines"
           */
          characterId: string;
          /**
           * The character's facial expression.
           * Optional — defaults to "" when left out.
           * @example "wary, squinting into the wind"
           */
          expression?: string;
          /**
           * The character's pose.
           * Optional — defaults to "" when left out.
           * @example "standing, one hand holding her hat"
           */
          pose?: string;
          /**
           * What the character is doing.
           * Optional — defaults to "" when left out.
           * @example "looking up at the tower"
           */
          action?: string;
          /**
           * The outfit, only if it changes. Naming one of the character's outfits (project data lists them under outfits) switches the character into it from this panel on, reference image included, until another is named; anything else describes this panel's wardrobe.
           * Optional — defaults to "" when left out.
           * @example "Storm gear, hood up"
           */
          outfit?: string;
          /**
           * How long an outfit named in outfit is worn. "onward" (the default): from this panel until another is named. "panel": this panel only, after which the character is back in what they wore before (a towel after a shower, a borrowed coat for one scene beat).
           * Optional — may be left out.
           * @example "panel"
           */
          outfitScope?: "onward" | "panel";
          /**
           * Where the character is in the frame. Also used to point the speech bubble's tail at the speaker.
           * Optional — defaults to "" when left out.
           * @example "left foreground"
           */
          position?: string;
        }[];
        /**
         * The key (or id) of the panel's location from the prompt's project data. Leave it out to use the scene's location.
         * Optional — may be left out.
         * @example "vell"
         */
        locationId?: string;
        /**
         * The focal subject and where it sits in the frame.
         * Optional — defaults to "" when left out.
         * @example "Ines small in the lower left, the tower filling the right two thirds"
         */
        composition?: string;
        /**
         * What is in the foreground; best drawn from the location's key features.
         * Optional — may be left out.
         * @example "wet planks of the jetty"
         */
        foreground?: string;
        /**
         * What is in the middle distance.
         * Optional — may be left out.
         * @example "seaweed-covered rocks at the base"
         */
        midground?: string;
        /**
         * What is in the background.
         * Optional — may be left out.
         * @example "the white tower and red lantern room against low cloud"
         */
        background?: string;
        /**
         * Light source, direction and colour temperature. Must stay inside the project's art direction.
         * Optional — may be left out.
         * @example "cold overcast daylight from the left"
         */
        lighting?: string;
        /**
         * The feeling of the panel; the image prompt adds it as the mood. Must stay inside the project's art direction.
         * Optional — may be left out.
         * @example "quiet unease"
         */
        emotion?: string;
        /**
         * The panel's main action. Used when the panel has no prompt draft action.
         * Optional — may be left out.
         * @example "Ines stops and looks up at the tower"
         */
        action?: string;
        /**
         * Facts that must visibly carry over from earlier panels, one per item. Added to the image prompt.
         * Optional — defaults to [] when left out.
         * @example ["notebook in her coat pocket"]
         */
        continuityRequirements?: string[];
        /**
         * Where to keep the image calm so lettering can be added later. Plan it for every panel with dialogue or narration; leave it out for film projects.
         * Optional — may be left out.
         */
        negativeSpace?: {
          /**
           * The part of the frame to keep clear.
           * @example "upper left sky"
           */
          area: string;
          /**
           * What will go in that space.
           * @example "dialogue"
           */
          purpose: "dialogue" | "narration" | "sfx";
        };
        /**
         * Keys (or ids) of props from the prompt's project data that appear in the panel. Unknown keys are dropped.
         * Optional — defaults to [] when left out.
         * @example ["notebook"]
         */
        propIds?: string[];
        /**
         * Leave empty. The app fills it with the ids of the bubbles it creates from `dialogue`.
         * Optional — defaults to [] when left out.
         * @example []
         */
        dialogueIds?: string[];
        /**
         * Leave empty. The app fills it with the ids of the captions it creates from `narration`.
         * Optional — defaults to [] when left out.
         * @example []
         */
        narrationIds?: string[];
        /**
         * Leave empty. The app fills it with the ids of the sound effects it creates from `sfx`.
         * Optional — defaults to [] when left out.
         * @example []
         */
        sfxIds?: string[];
        /**
         * Vertical strips only: how long the reader spends on the panel, which sets its height in the strip. "short" reads fast, "tall" and "very-tall" hold a moment. Ignored by other formats.
         * Optional — may be left out.
         * @example "tall"
         */
        height?: "short" | "normal" | "tall" | "very-tall";
        /**
         * Vertical strips only: how this panel meets the one above it. The first panel of a chapter needs none. Ignored by other formats.
         * Optional — may be left out.
         */
        seam?: {
          /**
           * "gap" shows background between panels (a beat change); "butt" joins them with no break (action continues); "bleed" overlaps with a hard edge; "dissolve" overlaps with a blend; "fade" fades both edges into a colour (a change of scene, place or time).
           * Optional — defaults to "gap" when left out.
           * @example "fade"
           */
          kind?: "gap" | "butt" | "bleed" | "dissolve" | "fade";
          /**
           * Pixels at the strip's width: the gap, the overlap depth, or the fade band. Leave it out to size it from the panels it joins.
           * Between 0 and 2000.
           * Optional — may be left out.
           * @example 120
           */
          size?: number;
          /**
           * The colour to fade through, as a hex code; only used by "fade". Defaults to the strip background.
           * Must match /^#[0-9a-fA-F]{6}$/.
           * Optional — may be left out.
           * @example "#0b0f1a"
           */
          color?: string;
        };
      };
      /**
       * Speech bubbles in the panel, in reading order; each at most about 20 words. Leave empty for film projects.
       * Optional — defaults to [] when left out.
       */
      dialogue?: {
        /**
         * The speaker's character key, or empty when the speaker is off-panel. The bubble's tail points at them.
         * Optional — defaults to "" when left out.
         * @example "tomas"
         */
        speaker?: string;
        /**
         * The words in the bubble.
         * @example "You're the one they sent to put out my light."
         */
        text: string;
        /**
         * The bubble style: spoken, thought, shouted or whispered.
         * Optional — defaults to "normal" when left out.
         * @example "shout"
         */
        kind: "normal" | "thought" | "shout" | "whisper";
        /**
         * Where in the panel the bubble should go if there is room. Leave it out to let the app choose.
         * Optional — may be left out.
         * @example "top-right"
         */
        preferredQuadrant?: "top-left" | "top-right" | "bottom-left" | "bottom-right" | "top" | "bottom";
      }[];
      /**
       * Caption text for the panel, one caption per item. Optional.
       * Optional — defaults to [] when left out.
       * @example ["The light at Vell had not gone dark in forty years."]
       */
      narration?: string[];
      /**
       * Sound effects drawn in the panel, one per item. Leave empty for film projects.
       * Optional — defaults to [] when left out.
       * @example ["WHOOSH"]
       */
      sfx?: string[];
    }[];
  }[];
}
```
