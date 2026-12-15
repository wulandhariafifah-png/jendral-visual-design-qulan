# OpenManga answer formats detail — ImageDescription

The full ImageDescription interface: overview, style, character bible, outfit, location, lighting, composition, mood, props, era, pose, technique, custom and uncertain. Open when answering Describe image.

Field comments give meaning, whether a field can be left out, its default and an `@example` value from *The Lamp at Vell*; the assembled complete-example JSON is omitted because it only repeats those `@example` values. Overview: `upstream/pr0h0__OpenManga/docs/ANSWER_FORMATS.md`.

## ImageDescription

Asked by **Describe image** — what a reference image shows, by the aspects you asked for. Attach the image.

```ts
/** A description of a reference image, covering only the aspects that were asked for. */
interface ImageDescription {
  /**
   * One or two sentences about the image as a whole. Always filled.
   * Optional — defaults to "" when left out.
   * @example "A woman in a navy oilskin coat stands on a wet jetty, looking up at a white lighthouse under low cloud."
   */
  overview?: string;
  /**
   * How the image is drawn, not what it shows. It can be used as the project's art style; its fields then go into the art direction of every image prompt.
   * Optional — may be left out.
   */
  style?: {
    /**
     * The style in one or two sentences.
     * Optional — defaults to "" when left out.
     * @example "Clean ink linework with flat muted colour and soft cel shading."
     */
    summary?: string;
    /**
     * Line weight and quality.
     * Optional — defaults to "" when left out.
     * @example "fine, even ink lines, heavier on outer contours"
     */
    lineTreatment?: string;
    /**
     * How colour is used.
     * Optional — defaults to "" when left out.
     * @example "full colour, muted blues and greys with red accents"
     */
    colorPolicy?: string;
    /**
     * How shading is done.
     * Optional — defaults to "" when left out.
     * @example "two-tone cel shading"
     */
    shading?: string;
    /**
     * How much detail there is.
     * Optional — defaults to "" when left out.
     * @example "detailed backgrounds, simpler figures"
     */
    detailLevel?: string;
    /**
     * How faces are drawn.
     * Optional — defaults to "" when left out.
     * @example "realistic proportions, small eyes, minimal nose line"
     */
    faceRendering?: string;
    /**
     * How backgrounds are drawn.
     * Optional — defaults to "" when left out.
     * @example "painted skies, inked architecture"
     */
    backgroundRendering?: string;
    /**
     * How movement is shown.
     * Optional — defaults to "" when left out.
     * @example "none; still, posed frames"
     */
    motionEffects?: string;
    /**
     * The contrast level.
     * Optional — defaults to "" when left out.
     * @example "medium, soft"
     */
    contrast?: string;
    /**
     * Screen tones, if any. Dropped from prompts for colour projects.
     * Optional — defaults to "" when left out.
     * @example "none"
     */
    screenTones?: string;
    /**
     * The lighting approach of the style.
     * Optional — defaults to "" when left out.
     * @example "diffuse natural light, few hard shadows"
     */
    lighting?: string;
    /**
     * What the style clearly avoids, one per item. Image prompts list them under "Avoid".
     * Optional — defaults to [] when left out.
     * @example ["photoreal rendering","heavy speed lines"]
     */
    exclusions?: string[];
    /**
     * true when the image is a photograph or a photoreal render rather than drawn or painted art. Image prompts then ask for live-action photography.
     * Optional — may be left out.
     * @example false
     */
    photoreal?: boolean;
  };
  /**
   * The most prominent figure, as a character bible. It can be used to create a character. Leave a field empty rather than inventing what the image does not show.
   * Optional — may be left out.
   */
  character?: {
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
  /**
   * The clothing in its own right, in enough detail to redraw it on another figure.
   * Optional — may be left out.
   */
  outfit?: {
    /**
     * Outfit in one or two sentences.
     * Optional — defaults to "" when left out.
     * @example "A long navy oilskin coat over a grey jumper, with dark trousers and black boots."
     */
    summary?: string;
    /**
     * Specific points about the outfit, one per item.
     * Optional — defaults to [] when left out.
     * @example ["coat buttoned to the collar","wool jumper with a ribbed neck","boots wet to the ankle"]
     */
    details?: string[];
  };
  /**
   * The setting behind and around the subject. It can be used to create a location.
   * Optional — may be left out.
   */
  location?: {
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
  /**
   * Key light, shadows, time of day and the palette the image is built from.
   * Optional — may be left out.
   */
  lighting?: {
    /**
     * Lighting in one or two sentences.
     * Optional — defaults to "" when left out.
     * @example "Flat overcast daylight from the left, cool and low in contrast."
     */
    summary?: string;
    /**
     * Specific points about the lighting, one per item.
     * Optional — defaults to [] when left out.
     * @example ["no hard shadows","dominant slate grey, accent red"]
     */
    details?: string[];
  };
  /**
   * Shot type, camera angle, how the frame is divided and where the eye goes.
   * Optional — may be left out.
   */
  composition?: {
    /**
     * Composition in one or two sentences.
     * Optional — defaults to "" when left out.
     * @example "Low-angle wide shot; the figure small in the lower left, the tower filling the right."
     */
    summary?: string;
    /**
     * Specific points about the composition, one per item.
     * Optional — defaults to [] when left out.
     * @example ["jetty leads the eye to the tower","horizon in the lower third"]
     */
    details?: string[];
  };
  /**
   * The feeling the image carries and the choices that create it.
   * Optional — may be left out.
   */
  mood?: {
    /**
     * Mood in one or two sentences.
     * Optional — defaults to "" when left out.
     * @example "Lonely and uneasy, softened by the warm lamp."
     */
    summary?: string;
    /**
     * Specific points about the mood, one per item.
     * Optional — defaults to [] when left out.
     * @example ["small figure against a large tower","cold palette with one warm light"]
     */
    details?: string[];
  };
  /**
   * Notable objects, weapons, furniture and set dressing.
   * Optional — may be left out.
   */
  props?: {
    /**
     * Props in one or two sentences.
     * Optional — defaults to "" when left out.
     * @example "A small green notebook sticks out of the coat pocket."
     */
    summary?: string;
    /**
     * Specific points about the props, one per item.
     * Optional — defaults to [] when left out.
     * @example ["notebook with a red elastic band","coil of rope on the jetty"]
     */
    details?: string[];
  };
  /**
   * The period and cultural setting the image suggests, and the cues that place it.
   * Optional — may be left out.
   */
  era?: {
    /**
     * Era in one or two sentences.
     * Optional — defaults to "" when left out.
     * @example "Mid-20th-century northern European coast."
     */
    summary?: string;
    /**
     * Specific points about the era, one per item.
     * Optional — defaults to [] when left out.
     * @example ["oilskin workwear","paraffin lamp in the lantern room"]
     */
    details?: string[];
  };
  /**
   * The layout of a sketch or pose drawing: each figure's pose and place in the frame, and the framing.
   * Optional — may be left out.
   */
  pose?: {
    /**
     * One plain sentence a comic panel's composition can use as is: figures, placement, facing, pose, shot and angle.
     * Optional — defaults to "" when left out.
     * @example "one figure standing centred, full body, facing the viewer, hands on hips, feet shoulder-width apart, eye-level medium-wide shot"
     */
    summary?: string;
    /**
     * One entry per figure, left to right.
     * Optional — defaults to [] when left out.
     * @example ["standing centred, facing the viewer, hands on hips"]
     */
    figures?: string[];
    /**
     * Shot type, camera angle and how much of each figure is in frame.
     * Optional — defaults to "" when left out.
     * @example "eye-level medium-wide shot, whole figure in frame"
     */
    framing?: string;
  };
  /**
   * The apparent medium and process.
   * Optional — may be left out.
   */
  technique?: {
    /**
     * Technique in one or two sentences.
     * Optional — defaults to "" when left out.
     * @example "Digital ink with flat colour and a light paper grain."
     */
    summary?: string;
    /**
     * Specific points about the technique, one per item.
     * Optional — defaults to [] when left out.
     * @example ["visible paper texture","no halftone"]
     */
    details?: string[];
  };
  /**
   * The answer to the caller's own question, when the prompt includes one; otherwise empty.
   * Optional — defaults to "" when left out.
   * @example ""
   */
  custom?: string;
  /**
   * What could not be told from the image, one per item. Better than a confident guess.
   * Optional — defaults to [] when left out.
   * @example ["eye colour (face in shadow)"]
   */
  uncertain?: string[];
}
```
