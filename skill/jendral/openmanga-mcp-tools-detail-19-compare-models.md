# OpenManga MCP tools — detail 19: compare_models, video_clips, manage_panel_artwork, run_panel_check, manage_panel

Verbatim sections from the generated upstream MCP catalogue; each gives description, scopes, sensitivity, idempotency, annotations, approval keys and wrapped endpoints where present, and input/output schemas.

### compare_models

Draw one panel with 2-4 image models side by side. run: runs (each an ai choice: credentialId, model) — each spends that key's credits (may need approval); asynchronous, returns the jobs. get: the newest comparison — per run provider, model, status, artwork (assetId: see it with get_image), time taken, estimated cost and visual check. pick: jobId — that run's artwork becomes the panel's active version; draw more panels with the same credentialId and model (generate_panel / run_bulk_generation ai).

- **Scopes:** `panels:read` — per action, see description
- **Sensitivity:** spend (the most sensitive action; each call is classified by what it does)
- **Idempotent:** no — accepts `idempotencyKey`
- **Annotations:** readOnly=false, destructive=false, idempotent=false, openWorld=false
- **Approval action keys:** `panel.compare`, `panel.compare_pick`
- **Wraps:** `POST /api/panels/:id/compare`, `GET /api/panels/:id/compare`, `POST /api/panels/:id/compare/pick`

<details><summary>Input schema</summary>

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "action": {
      "type": "string",
      "enum": [
        "run",
        "get",
        "pick"
      ]
    },
    "panelId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "runs": {
      "minItems": 2,
      "maxItems": 4,
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "credentialId": {
            "description": "One of the user's saved provider keys (ids from get_server_info).",
            "type": "string",
            "format": "uuid",
            "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
          },
          "provider": {
            "description": "Use the user's first saved key for this provider kind.",
            "type": "string",
            "maxLength": 40
          },
          "model": {
            "type": "string",
            "maxLength": 200
          }
        }
      }
    },
    "jobId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "idempotencyKey": {
      "description": "Optional client request id. Retrying with the same key and arguments returns the first result instead of repeating the action; the same key with different arguments is a conflict.",
      "type": "string",
      "minLength": 8,
      "maxLength": 128,
      "pattern": "^[\\w.:-]+$"
    }
  },
  "required": [
    "action",
    "panelId"
  ]
}
```

</details>

<details><summary>Output (<code>data</code>) schema</summary>

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {},
  "additionalProperties": {}
}
```

</details>

### video_clips

AI video: a shot's video clip (image-to-video from its artwork, or from its words alone on models that can), played in video renders in place of its still and camera move. models: the video models with lengths, resolutions, shapes, end-frame and sound support, price per second and whether the user can run them (`still-motion` is free on every server: the image with a camera move; paid ones run on the user's key for their provider: fal, google (Veo on a Gemini key), kling, runway, minimax, byteplus). list (panelId): its clips, the one it plays, clips being made, the prompt a clip would get. generate (panelId, runs: 1 model, or 2-4 to compare; seconds up to 60, resolution 480p|720p|1080p, aspect, audio, seed, prompt: what moves, endAssetId: an image to land on): one run becomes the shot's clip when done, compared runs are kept to pick from; dryRun=true only prices it. A shot longer than the model's longest clip is made in parts (partSeconds, default the longest; 20 s in parts of 5 s is 4 parts), each starting from the last frame of the part before and joined into one clip; `parts` says what happens in each part in order (blank parts carry the action on), so write them for a long shot. use (panelId, assetId or null for the still). delete (panelId, assetId). animate_chapter (chapterId, one ai, onlyMissing): a clip for every drawn shot, dryRun=true for the count and cost first. Paid runs spend the user's credits at the model's per-second price for every part (may need approval); asynchronous: poll get_job, then list. Set the shot's clip prompt, sound (clipAudio mix|mute) and text on screen with update_panel `video`.

- **Scopes:** `panels:read` — per action, see description
- **Sensitivity:** spend (the most sensitive action; each call is classified by what it does)
- **Idempotent:** no — accepts `idempotencyKey`
- **Annotations:** readOnly=false, destructive=false, idempotent=false, openWorld=false
- **Approval action keys:** `panel.clip`, `panel.clip_use`, `panel.clip_delete`, `chapter.clips`
- **Wraps:** `GET /api/video-models`, `GET /api/panels/:id/clips`, `POST /api/panels/:id/clips`, `POST /api/panels/:id/clips/use`, `DELETE /api/clips/:assetId`, `POST /api/chapters/:id/clips`

<details><summary>Input schema</summary>

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "action": {
      "type": "string",
      "enum": [
        "models",
        "list",
        "generate",
        "use",
        "delete",
        "animate_chapter"
      ]
    },
    "panelId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "chapterId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "runs": {
      "minItems": 1,
      "maxItems": 4,
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "model": {
            "description": "A video model id (default: still-motion, free).",
            "type": "string",
            "maxLength": 200
          },
          "credentialId": {
            "description": "The user's key for the model's provider (ids from get_server_info).",
            "type": "string",
            "format": "uuid",
            "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
          },
          "provider": {
            "description": "Use the user's first saved key of this provider kind (default: the model's provider).",
            "type": "string",
            "maxLength": 40
          }
        }
      }
    },
    "ai": {
      "type": "object",
      "properties": {
        "model": {
          "description": "A video model id (default: still-motion, free).",
          "type": "string",
          "maxLength": 200
        },
        "credentialId": {
          "description": "The user's key for the model's provider (ids from get_server_info).",
          "type": "string",
          "format": "uuid",
          "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
        },
        "provider": {
          "description": "Use the user's first saved key of this provider kind (default: the model's provider).",
          "type": "string",
          "maxLength": 40
        }
      }
    },
    "seconds": {
      "type": "number",
      "minimum": 1,
      "maximum": 60
    },
    "partSeconds": {
      "type": "number",
      "minimum": 1,
      "maximum": 20
    },
    "parts": {
      "maxItems": 12,
      "type": "array",
      "items": {
        "type": "string",
        "maxLength": 600
      }
    },
    "resolution": {
      "type": "string",
      "enum": [
        "480p",
        "720p",
        "1080p"
      ]
    },
    "aspect": {
      "type": "string",
      "enum": [
        "16:9",
        "9:16",
        "1:1"
      ]
    },
    "audio": {
      "type": "boolean"
    },
    "seed": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
    },
    "prompt": {
      "type": "string",
      "maxLength": 1500
    },
    "endAssetId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "assetId": {
      "anyOf": [
        {
          "type": "string",
          "format": "uuid",
          "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
        },
        {
          "type": "null"
        }
      ]
    },
    "onlyMissing": {
      "type": "boolean"
    },
    "dryRun": {
      "type": "boolean"
    },
    "idempotencyKey": {
      "description": "Optional client request id. Retrying with the same key and arguments returns the first result instead of repeating the action; the same key with different arguments is a conflict.",
      "type": "string",
      "minLength": 8,
      "maxLength": 128,
      "pattern": "^[\\w.:-]+$"
    }
  },
  "required": [
    "action"
  ]
}
```

</details>

<details><summary>Output (<code>data</code>) schema</summary>

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {},
  "additionalProperties": {}
}
```

</details>

### manage_panel_artwork

list: a panel's artwork versions. activate: make an earlier version the panel's active artwork (sensitive). trash: move an old, inactive version to trash (delete class). Masked edits and uploading your own artwork need the OpenManga UI.

- **Scopes:** `panels:read`, `panels:write` — per action, see description
- **Sensitivity:** delete (the most sensitive action; each call is classified by what it does)
- **Idempotent:** yes
- **Annotations:** readOnly=false, destructive=true, idempotent=true, openWorld=false
- **Approval action keys:** `panel.artwork_activate`, `panel.artwork_trash`
- **Wraps:** `GET /api/panels/:id/versions`, `POST /api/panels/:id/versions/:assetId/activate`, `DELETE /api/panels/:id/versions/:assetId`

<details><summary>Input schema</summary>

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "action": {
      "type": "string",
      "enum": [
        "list",
        "activate",
        "trash"
      ]
    },
    "panelId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "assetId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    }
  },
  "required": [
    "action",
    "panelId"
  ]
}
```

</details>

<details><summary>Output (<code>data</code>) schema</summary>

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {},
  "additionalProperties": {}
}
```

</details>

### run_panel_check

check: queue a vision check of a panel's active artwork (cast and headcount, plus the visual checks the project turned on in settings.consistencyCheck.checks: identity, outfit, props, location, expression, pose, framing, anatomy, stray text, style, palette, faces under lettering; a PanelCheck). A failed check set to regenerate re-rolls the panel by itself; panel.qa.autoFix says so. describe_guide: queue a vision description of the panel's layout guide (pose, figure placement, framing); the job's result.description.pose.summary is one sentence you can put into the panel's composition with update_panel `spec` once the user agrees. Both are asynchronous: they return a job; poll get_job. Manual mode shows you the image in get_manual_prompt and asks for the answer; a provider run spends credits (may need approval). dismiss_review instead clears the panel's review flag.

- **Scopes:** `panels:write`, `generations:run` — per action, see description
- **Sensitivity:** spend (the most sensitive action; each call is classified by what it does)
- **Idempotent:** no
- **Annotations:** readOnly=false, destructive=false, idempotent=false, openWorld=false
- **Approval action keys:** `panel.check`, `panel.describe_guide`, `panel.review_dismiss`
- **Wraps:** `POST /api/panels/:id/check`, `POST /api/panels/:id/guide/describe`, `POST /api/panels/:id/review/dismiss`

<details><summary>Input schema</summary>

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "panelId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "action": {
      "default": "check",
      "type": "string",
      "enum": [
        "check",
        "describe_guide",
        "dismiss_review"
      ]
    },
    "ai": {
      "type": "object",
      "properties": {
        "manual": {
          "description": "Paste mode: the job compiles its prompt and waits for your answer (get_manual_prompt). No spending.",
          "type": "boolean"
        },
        "credentialId": {
          "description": "One of the user's saved provider keys (ids from get_server_info).",
          "type": "string",
          "format": "uuid",
          "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
        },
        "provider": {
          "description": "Use the user's first saved key for this provider kind.",
          "type": "string",
          "maxLength": 40
        },
        "model": {
          "description": "Model id; defaults to the provider's first model.",
          "type": "string",
          "maxLength": 200
        }
      }
    },
    "batch": {
      "type": "boolean"
    }
  },
  "required": [
    "panelId"
  ]
}
```

</details>

<details><summary>Output (<code>data</code>) schema</summary>

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {},
  "additionalProperties": {}
}
```

</details>

### manage_panel

split: split a panel into two (horizontal or vertical). delete: remove a panel (delete class, may need approval).

- **Scopes:** `panels:write`
- **Sensitivity:** delete (the most sensitive action; each call is classified by what it does)
- **Idempotent:** no
- **Annotations:** readOnly=false, destructive=true, idempotent=false, openWorld=false
- **Approval action keys:** `panel.split`, `panel.delete`
- **Wraps:** `POST /api/panels/:id/split`, `DELETE /api/panels/:id`

<details><summary>Input schema</summary>

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "action": {
      "type": "string",
      "enum": [
        "split",
        "delete"
      ]
    },
    "panelId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "direction": {
      "type": "string",
      "enum": [
        "horizontal",
        "vertical"
      ]
    }
  },
  "required": [
    "action",
    "panelId"
  ]
}
```

</details>

<details><summary>Output (<code>data</code>) schema</summary>

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {},
  "additionalProperties": {}
}
```

</details>

