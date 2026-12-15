# Answer formats — StoryAnalysis

Analyse story; examples from *The Lamp at Vell*. Overview: `upstream/pr0h0__OpenManga/docs/ANSWER_FORMATS.md`.

## StoryAnalysis

Asked by **Analyse story** — reads the story and proposes the cast, places, props and chapters.

```ts
/** The story bible read from the source text: cast, places, props, world and chapter breakdown. */
interface StoryAnalysis {
  /**
   * The story's title.
   * Optional — defaults to "" when left out.
   * @example "The Lamp at Vell"
   */
  title?: string;
  /**
   * A short summary of the whole story. Shown for review with the analysis.
   * @example "A lighthouse engineer sent to shut down the old light at Vell finds its keeper will not leave, and a storm forces them to keep the lamp burning together."
   */
  summary: string;
  /**
   * The main genre. Shown for review with the analysis.
   * Optional — defaults to "" when left out.
   * @example "drama"
   */
  genre?: string;
  /**
   * A narrower genre within it. Shown for review with the analysis.
   * Optional — defaults to "" when left out.
   * @example "maritime slice of life"
   */
  subgenre?: string;
  /**
   * The story's overall tone. Shown for review with the analysis.
   * Optional — defaults to "" when left out.
   * @example "quiet, bittersweet, hopeful"
   */
  tone?: string;
  /**
   * What the story is about underneath the plot, one per item.
   * Optional — defaults to [] when left out.
   * @example ["duty","letting go","old and new ways"]
   */
  themes?: string[];
  /**
   * Where the story takes place. Goes into the project's world notes (if it has none yet), which planning receives.
   * Optional — defaults to "" when left out.
   * @example "a remote lighthouse on a rocky northern coast"
   */
  setting?: string;
  /**
   * When the story takes place; added next to the setting in the world notes.
   * Optional — defaults to "" when left out.
   * @example "late 1950s"
   */
  period?: string;
  /**
   * How fast the story moves. Shown for review with the analysis.
   * Optional — defaults to "" when left out.
   * @example "slow build to a storm-night climax"
   */
  pacing?: string;
  /**
   * Images that recur through the story, one per item. Added to the project's world notes.
   * Optional — defaults to [] when left out.
   * @example ["the turning beam","rain on glass","the open notebook"]
   */
  visualMotifs?: string[];
  /**
   * The key of the main character. Must equal one of `characters[].key`.
   * Optional — defaults to "" when left out.
   * @example "ines"
   */
  protagonistKey?: string;
  /**
   * Everyone who appears or acts in the story, once each. Each becomes a character in the project's cast, unless one with the same key or name already exists.
   * Optional — defaults to [] when left out.
   */
  characters?: {
    /**
     * A short lowercase slug for this character. Other fields refer to the character by this key.
     * At least 1 characters.
     * @example "ines"
     */
    key: string;
    /**
     * The character's name as it appears in the cast list.
     * At least 1 characters.
     * @example "Ines Varga"
     */
    name: string;
    /**
     * Other names, epithets or descriptions the text uses for the same person, so they are not counted twice.
     * Optional — defaults to [] when left out.
     * @example ["the engineer","Miss Varga"]
     */
    aliases?: string[];
    /**
     * The character's part in the story.
     * Optional — defaults to "supporting" when left out.
     * @example "protagonist"
     */
    role: "protagonist" | "antagonist" | "supporting" | "minor";
    /**
     * What the character looks like and how they behave, precise enough to draw them the same in every panel. It becomes the character's first design version.
     */
    bible: {
      /**
       * How the character presents, as it should be drawn.
       * Optional — defaults to "" when left out.
       * @example "woman"
       */
      genderPresentation?: string;
      /**
       * Apparent age, best as a number range.
       * Optional — defaults to "" when left out.
       * @example "early 30s"
       */
      ageRange?: string;
      /**
       * Height, ideally relative to the rest of the cast.
       * Optional — defaults to "" when left out.
       * @example "tall, a head above Tomas"
       */
      height?: string;
      /**
       * Body shape and frame.
       * Optional — defaults to "" when left out.
       * @example "lean, long-limbed"
       */
      build?: string;
      /**
       * The shape of the face.
       * Optional — defaults to "" when left out.
       * @example "narrow oval with a pointed chin"
       */
      faceShape?: string;
      /**
       * Skin tone. The image prompt adds the word "skin" after it.
       * Optional — defaults to "" when left out.
       * @example "light olive"
       */
      skinTone?: string;
      /**
       * Eye shape and colour.
       * Optional — defaults to "" when left out.
       * @example "hooded grey eyes"
       */
      eyes?: string;
      /**
       * Eyebrow shape and colour.
       * Optional — defaults to "" when left out.
       * @example "straight dark brows"
       */
      eyebrows?: string;
      /**
       * Nose shape.
       * Optional — defaults to "" when left out.
       * @example "long straight nose"
       */
      nose?: string;
      /**
       * Mouth and lips.
       * Optional — defaults to "" when left out.
       * @example "thin lips, often pressed together"
       */
      mouth?: string;
      /**
       * Exact hair colour, length and style.
       * Optional — defaults to "" when left out.
       * @example "shoulder-length black hair tied back, a silver streak at the left temple"
       */
      hair?: string;
      /**
       * Beard or moustache; leave empty when there is none.
       * Optional — defaults to "" when left out.
       * @example ""
       */
      facialHair?: string;
      /**
       * Visible marks that help tell the character apart, one per item.
       * Optional — defaults to [] when left out.
       * @example ["small faded mark on the right cheekbone","ink stains on the fingertips"]
       */
      distinctiveFeatures?: string[];
      /**
       * The default outfit with colours and materials. It becomes the character's "Default" outfit and is drawn whenever a panel names no other outfit.
       * Optional — defaults to "" when left out.
       * @example "navy oilskin coat over a grey wool jumper, dark canvas trousers, black rubber boots"
       */
      wardrobe?: string;
      /**
       * Things the character wears besides clothes, one per item.
       * Optional — defaults to [] when left out.
       * @example ["round wire glasses","brass pocket watch"]
       */
      accessories?: string[];
      /**
       * Weapons the character carries, one per item; empty when none.
       * Optional — defaults to [] when left out.
       * @example []
       */
      weapons?: string[];
      /**
       * Objects the character usually carries, one per item.
       * Optional — defaults to [] when left out.
       * @example ["weather notebook","pencil stub"]
       */
      props?: string[];
      /**
       * Personality in a few words. Kept apart from appearance so it never reaches the drawing as a look.
       * Optional — defaults to "" when left out.
       * @example "precise, stubborn, quietly kind"
       */
      personality?: string;
      /**
       * How the personality shows in posture and gesture; the image prompt uses it for the character's reference sheet.
       * Optional — defaults to "" when left out.
       * @example "taps her pencil against the notebook when thinking"
       */
      visualMannerisms?: string;
      /**
       * The expression the character wears when a panel does not say otherwise.
       * Optional — defaults to "" when left out.
       * @example "focused, slight frown"
       */
      defaultExpression?: string;
      /**
       * 3-6 short, visible identity markers that must stay the same in every panel. The image prompt lists them as "never change". Never put personality or plot facts here.
       * Optional — defaults to [] when left out.
       * @example ["silver streak in black hair","round wire glasses","navy oilskin coat"]
       */
      immutableTraits?: string[];
      /**
       * Other outfits the character wears in the story. Each one with a description becomes an extra outfit for the character, next to the default wardrobe.
       * Optional — defaults to [] when left out.
       */
      outfitVariants?: {
        /**
         * A short name for the outfit.
         * @example "Storm gear"
         */
        name: string;
        /**
         * What the outfit looks like, with colours and materials. An outfit with no description is not created.
         * Optional — defaults to "" when left out.
         * @example "yellow sou'wester hat and full-length yellow oilskins over the jumper"
         */
        description?: string;
      }[];
      /**
       * A one- or two-sentence description of the whole look.
       * Optional — defaults to "" when left out.
       * @example "A tall woman in her early 30s with tied-back black hair, a silver streak and wire glasses, in a navy oilskin coat."
       */
      summary?: string;
    };
  }[];
  /**
   * How characters relate to each other, one entry per pair and direction.
   * Optional — defaults to [] when left out.
   */
  relationships?: {
    /**
     * The key of the character the relationship is seen from. Must match a character key.
     * @example "ines"
     */
    from: string;
    /**
     * The key of the other character. Must match a character key.
     * @example "tomas"
     */
    to: string;
    /**
     * What the relationship is, in a word or two.
     * @example "reluctant respect"
     */
    kind: string;
    /**
     * Anything more about the relationship.
     * Optional — defaults to "" when left out.
     * @example "She was sent to retire him; by the end she wants his advice."
     */
    notes?: string;
  }[];
  /**
   * The places the story uses. Each becomes a location in the project, unless one with the same key or name already exists.
   * Optional — defaults to [] when left out.
   */
  locations?: {
    /**
     * A short lowercase slug for the place. Other fields refer to it by this key.
     * At least 1 characters.
     * @example "vell"
     */
    key: string;
    /**
     * The place's name as it appears in the project.
     * At least 1 characters.
     * @example "Vell Light"
     */
    name: string;
    /**
     * How the place looks. It becomes the location's first description version.
     */
    description: {
      /**
       * What sort of place it is: a room, building, street, vehicle interior, landscape and so on.
       * Optional — defaults to "" when left out.
       * @example "building"
       */
      kind?: string;
      /**
       * Building style, construction and materials.
       * Optional — defaults to "" when left out.
       * @example "whitewashed stone tower with an iron lantern room"
       */
      architecture?: string;
      /**
       * How the space is arranged, so it can be drawn the same way from any angle.
       * Optional — defaults to "" when left out.
       * @example "spiral stair up the tower; keeper's cottage attached at the base, facing the harbour"
       */
      layout?: string;
      /**
       * The colours the place is built from.
       * Optional — defaults to "" when left out.
       * @example "white stone, rust red ironwork, slate grey sea"
       */
      palette?: string;
      /**
       * The place's typical light. A panel falls back on it when neither its prompt draft nor its spec names lighting.
       * Optional — defaults to "" when left out.
       * @example "cold overcast daylight; warm lamp glow from the lantern room at night"
       */
      lighting?: string;
      /**
       * The feeling the place gives.
       * Optional — defaults to "" when left out.
       * @example "windswept and isolated, but cared for"
       */
      atmosphere?: string;
      /**
       * 3-6 features that make the place recognisable; panel images are asked to show them.
       * Optional — defaults to [] when left out.
       * @example ["red iron lantern gallery","brass lens behind the glass","seaweed-covered rocks at the base"]
       */
      keyFeatures?: string[];
      /**
       * Things about the place that must never change between images, one per item.
       * Optional — defaults to [] when left out.
       * @example ["tower is white with a red lantern room","cottage door faces the harbour"]
       */
      immutableTraits?: string[];
      /**
       * A one- or two-sentence description of the place. Panel image prompts use it to describe the location.
       * Optional — defaults to "" when left out.
       * @example "A whitewashed stone lighthouse with a red iron lantern room on a rocky point, a small cottage at its foot."
       */
      summary?: string;
    };
  }[];
  /**
   * Important objects in the story.
   * Optional — defaults to [] when left out.
   */
  props?: {
    /**
     * A short lowercase slug for the object. Other fields refer to it by this key.
     * At least 1 characters.
     * @example "notebook"
     */
    key: string;
    /**
     * The object's name as it appears in the project.
     * At least 1 characters.
     * @example "Ines's weather notebook"
     */
    name: string;
    /**
     * Whether the object matters visually across several scenes. Only recurring props are added to the project.
     * Optional — defaults to false when left out.
     * @example true
     */
    recurring?: boolean;
    /**
     * How the object looks. It becomes the prop's first description version.
     */
    description: {
      /**
       * What sort of object it is.
       * Optional — defaults to "" when left out.
       * @example "pocket notebook"
       */
      kind?: string;
      /**
       * What it is made of.
       * Optional — defaults to "" when left out.
       * @example "oilcloth cover, lined paper"
       */
      material?: string;
      /**
       * How big it is.
       * Optional — defaults to "" when left out.
       * @example "palm-sized"
       */
      size?: string;
      /**
       * Its colours.
       * Optional — defaults to "" when left out.
       * @example "dark green cover, cream pages, red elastic band"
       */
      colors?: string;
      /**
       * Details that make the object recognisable, one per item.
       * Optional — defaults to [] when left out.
       * @example ["red elastic band","dog-eared corners"]
       */
      keyFeatures?: string[];
      /**
       * Things about the object that must never change between images. Panel prompts list them next to the prop.
       * Optional — defaults to [] when left out.
       * @example ["dark green cover","red elastic band"]
       */
      immutableTraits?: string[];
      /**
       * A one- or two-sentence description of the object. Panel image prompts use it to describe the prop.
       * Optional — defaults to "" when left out.
       * @example "A palm-sized notebook with a dark green oilcloth cover held shut by a red elastic band."
       */
      summary?: string;
    };
  }[];
  /**
   * Facts about the story's world that hold everywhere in it.
   * Optional — defaults to {"worldRules":[],"factions":[],"uniforms":[],"technology":"","magicSystem":"","recurringScenery":[],"vehicles":[],"notes":""} when left out.
   */
  world?: {
    /**
     * Rules of the world, one per item. Added to the project's world notes.
     * Optional — defaults to [] when left out.
     * @example ["the lamp must be lit from sunset to sunrise","the supply boat comes once a fortnight"]
     */
    worldRules?: string[];
    /**
     * Groups, organisations or sides in the story. Added to the project's world notes.
     * Optional — defaults to [] when left out.
     */
    factions?: {
      /**
       * The group's name.
       * @example "Coastal Lights Board"
       */
      name: string;
      /**
       * Who they are and what they want.
       * Optional — defaults to "" when left out.
       * @example "The authority replacing keepers with automatic lamps."
       */
      description?: string;
    }[];
    /**
     * Uniforms worn in the story, one per item.
     * Optional — defaults to [] when left out.
     * @example ["Lights Board navy coat with brass buttons"]
     */
    uniforms?: string[];
    /**
     * The level and kind of technology. Added to the project's world notes.
     * Optional — defaults to "" when left out.
     * @example "paraffin lamps, clockwork lens drive, radio telephone"
     */
    technology?: string;
    /**
     * How magic works, if there is any; added to the world notes. When there is none, leave it empty or say so.
     * Optional — defaults to "" when left out.
     * @example "none; the lamp turning by itself is never explained"
     */
    magicSystem?: string;
    /**
     * Backgrounds that come back often, one per item.
     * Optional — defaults to [] when left out.
     * @example ["the harbour wall","the spiral stair"]
     */
    recurringScenery?: string[];
    /**
     * Vehicles in the story, one per item.
     * Optional — defaults to [] when left out.
     * @example ["the fortnightly supply boat"]
     */
    vehicles?: string[];
    /**
     * Anything else about the world.
     * Optional — defaults to "" when left out.
     * @example "The village of Vell is across the bay and never shown up close."
     */
    notes?: string;
  };
  /**
   * The story's major events, in order. Shown for review with the analysis.
   * Optional — defaults to [] when left out.
   */
  plotBeats?: {
    /**
     * The beat's position in the story, counting from 1.
     * Between -9007199254740991 and 9007199254740991.
     * @example 1
     */
    order: number;
    /**
     * What happens in this beat.
     * @example "Ines arrives at Vell with orders to shut down the light."
     */
    summary: string;
    /**
     * Keys of the characters in this beat. Each must match a character key.
     * Optional — defaults to [] when left out.
     * @example ["ines","tomas"]
     */
    characters?: string[];
    /**
     * The key of the place the beat happens in. Must match a location key.
     * Optional — defaults to "" when left out.
     * @example "vell"
     */
    locationKey?: string;
  }[];
  /**
   * The story split into chapters at natural breaks; at least one. Each becomes a chapter in the project, with its part of the source text attached.
   * At least 1 items.
   */
  chapters: {
    /**
     * The chapter's position, counting from 1.
     * Between -9007199254740991 and 9007199254740991.
     * @example 1
     */
    order: number;
    /**
     * The chapter's title. A chapter whose title already exists from an earlier analysis is skipped.
     * @example "The Last Keeper"
     */
    title: string;
    /**
     * What happens in the chapter and what has changed by its end.
     * Optional — defaults to "" when left out.
     * @example "Ines reaches Vell and meets Tomas, who refuses to leave; she agrees to stay until the storm passes."
     */
    summary?: string;
    /**
     * The first ~12 words of the chapter, copied exactly from the source text. The app searches for them to cut the source into chapters; if they cannot be found, the text is split evenly instead.
     * Optional — defaults to "" when left out.
     * @example "The supply boat left Ines on the jetty at Vell just as the wind"
     */
    sourceStart?: string;
    /**
     * The chapter's main beats, in order, one per item.
     * Optional — defaults to [] when left out.
     * @example ["Ines lands at Vell","Tomas refuses to leave","the storm comes in"]
     */
    beats?: string[];
  }[];
}
```
