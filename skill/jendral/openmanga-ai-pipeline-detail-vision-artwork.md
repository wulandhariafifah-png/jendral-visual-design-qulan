# OpenManga AI pipeline detail — vision QA, image description and own artwork

The opt-in vision consistency check and its aspects, describing a reference image, and bringing your own artwork. Open this for check modes/defaults, auto-regeneration, face boxes, describe aspects/apply semantics, or upload rules. Code paths are relative to `upstream/pr0h0__OpenManga/`. Overview: `upstream/pr0h0__OpenManga/docs/AI_PIPELINE.md`.


## Consistency check (vision QA, opt-in)

`settings.consistencyCheck = { enabled, credentialId, model, checks, autoFixBudgetUsd }`. After a panel generation
or edit activates new artwork, a `panel_check` job sends the 1024 px preview plus the expected cast (names, appearance,
and the expression and pose the panel asks of each) to a vision-capable text model (`panel-check` v3, schema
`PanelCheck`). The expected appearance uses the outfit the panel resolves to (see `upstream/pr0h0__OpenManga/docs/IMAGE_REFERENCES.md`), not the
bible's default wardrobe. The check's prompt is saved on its job like every other text step's.

**Visual checks.** `checks` sets each aspect to `off`, `flag`, `regenerate_once` or `regenerate_budget`; aspects left
out take their defaults (headcount, identity, outfit, stray text and covered faces flag; the rest are off):

| Aspect | Judged by | Against |
| --- | --- | --- |
| `headcount` | counted | missing expected characters, unexpected people, the headcount |
| `identity`, `outfit` | the model | each character's sheet and the outfit the panel resolves to |
| `props`, `location` | the model | the panel's props and location (skipped when it has none) |
| `expression` | the model | each character's expression and the panel's emotion |
| `pose` | the model | the pose of a **strict** layout guide (skipped without one) |
| `framing` | the model | the planned shot type and camera angle |
| `anatomy` | the model | extra, missing or broken limbs, hands, fingers; melted faces |
| `text` | the model | readable letters or words drawn into the art |
| `style`, `palette` | the model | the project's art style and colour mode |
| `covered_faces` | measured | the panel's bubbles and caption boxes over the face boxes (over 30% of a face) |

Only the aspects that are on and have something to judge against are asked about, all in the one call; the model
answers each as `{ ok, note }` in `aspects`. The verdict is computed deterministically and stored on `panels.qa`
(`verdict`, `problems`, `failed`, `checks`, and `autoFix`); the page grid outlines mismatches and the Panel tab's badge
names the first problem, shows the model's notes on hover, and has a **Run check** button (**Check again** once
checked; `POST /api/panels/:id/check`).

When a failed aspect is set to regenerate, the project's check is on and the panel still shows the checked art, the
worker queues a re-roll of the panel with the key that drew it (`operation: "visual-check"`, `parameters.autoFix` =
the re-roll's number in the row); its new art is checked in turn. `regenerate_once` allows one re-roll in a row;
`regenerate_budget` allows up to 3 while the project's automatic re-rolls have cost less than `autoFixBudgetUsd`
(default $2). The count follows the artwork's own generation job, so a check run by hand continues it. Otherwise the
panel is flagged and `qa.autoFix.skipped` says why. Covered faces is flag only: moving the lettering fixes it. The
project budget applies to re-rolls like any other generation.

**Check all panels** (`POST /api/projects/:projectId/checks`, scope a page, a chapter or neither for the whole
project) queues the same check for every panel with artwork, at most 500 at a time. Without `confirm: true` it only
returns the count, what it skipped (no artwork, already being checked, already checked) and an estimated cost. By
default (`onlyUnchecked`) it skips panels whose current artwork already has a check with face boxes. It uses the
project's consistency-check key when one is set, else the caller's text choice, and can be sent as a provider
batch. The button is on the chapter page, the Storyboard page and the page editor's lettering tools. The
**Storyboard** page (`/projects/:id/storyboard`) shows every panel of a chapter, filtered to all, no artwork,
failed, needs review, check mismatch or not checked; arrow keys move, Enter opens the panel in the editor, and C
(check) and G (regenerate) ask before they spend.

The check also lists every clearly visible face as a box (fractions of the image) named with the expected character
or `unknown`. **Move bubbles off faces** in the page editor's lettering tools
(`POST /api/pages/:id/lettering/fit-faces`, for a page, chapter or project) uses those boxes to re-place bubbles and
captions off the faces and point each tail at its speaker's face, with no image call. Panels without a current check
(none yet, stale, or made for other artwork) are left as they are and counted. DeepSeek
cannot read images, so this needs a BYOK vision model. Text providers accept `images` on chat messages (OpenAI-style
content parts, Anthropic image blocks).

## Describe a reference image

`POST /api/projects/:projectId/images/describe` (multipart: `file`, plus `aspects`, `custom`, `note`, `ai`,
`batch` as form values) uploads an image and queues an `image_describe` job; `POST /api/assets/:id/describe`
does the same for an image already in the project (a panel, a reference, an earlier upload). Both refuse before
storing anything, so a request rejected for want of a key leaves no orphan image behind.

The job attaches the 1024 px preview to the user message and asks `image-describe` v2 for the schema
`ImageDescription`. Eleven aspects, each with its own prompt fragment rather than one broad instruction:

| aspect | returns | applies to |
|---|---|---|
| `style` | `StyleDefinition` | the project's art direction |
| `character` | `CharacterBible` | a new character |
| `location` | `LocationDescription` | a new location |
| `outfit`, `lighting`, `composition`, `mood`, `props`, `era`, `technique` | prose + bullet details | copied by hand |
| `pose` (v2) | one composition-ready sentence, per-figure notes, framing | a layout guide's pose text, after review (*Describe pose* on a layout guide) |

The three that map onto an entity return **exactly** the shape that entity's existing endpoint already accepts, so
applying a result is a plain `POST` of the object — there is no translation step and no write path of its own.
Every field is optional: only the requested aspects are asked for, and a partial answer still parses. What the
model could not see goes in `uncertain` rather than being guessed.

The prompt forbids identifying real people or naming a work an image might come from; it describes only what is
visible. Uploads are stored as `source_image` assets, so a frame can also be attached as a reference to a later
generation. Needs a vision-capable key — DeepSeek cannot read images.

**The library is cross-project, the run is not.** `GET /api/image-descriptions` lists past descriptions with their
image, aspects, custom question and result, spanning every project the caller is a member of (`?scope=project`
narrows it). A run bills and is access-checked against the project it happened in, because that is where the
budget and the asset live — but reusing the answer elsewhere costs nothing, which is the point: a style read from
one reference is exactly what you want in another project. `DELETE /api/image-descriptions/:id` removes one along
with the image it was read from, unless a panel or reference has adopted that image meanwhile.

Applying a result targets the project you are in: the style aspect becomes a new art-direction version, and the
character and location aspects either create a new entity or add a version to an existing one. A version rather
than an edit, so it works whatever the current version's status is and the previous description stays in history —
and it is not made current, since approval is what promotes a version (see
[IMAGE_REFERENCES](upstream/pr0h0__OpenManga/docs/IMAGE_REFERENCES.md#which-version-a-panel-draws-from)).

## Bring your own artwork

`POST /api/panels/:id/artwork/upload` (multipart: `file`) puts an image you already have into the slot generation
would have filled. PNG, JPEG or WebP, validated and re-encoded by the same upload path references use, so a
truncated or mislabelled file is refused with a 415 rather than becoming a broken panel.

Nothing downstream can tell the difference, and that is deliberate. An uploaded image is stored as a `panel_art`
asset whose `metadata.panelId` names the panel — which is the only thing that makes any asset a version of a
panel — and the panel's `activeArtworkAssetId` is pointed at it. Its `generationJobId` is simply null, which is
why the version list joins the job table on the left: an uploaded version appears in the history beside generated
ones, can be compared with them, superseded, trashed, or brought back with the ordinary
`POST /api/panels/:id/versions/:assetId/activate`. Lettering, page render, webtoon stitching, PDF and video
export all read the active artwork and never ask where it came from.

The upload activates immediately, since that is the point of uploading. A locked panel refuses it, exactly as it
refuses generation.

In the app it is the **Upload artwork** button in the panel editor's Versions tab, offered whether or not the
panel has any artwork yet — a panel with no versions is precisely the case where you have no key and a picture of
your own.
