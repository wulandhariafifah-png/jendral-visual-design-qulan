# OpenManga MCP tools — detail 27: edit_video, export_targets, get_accessibility, get_provenance

Verbatim sections from the generated upstream MCP catalogue; each gives description, scopes, sensitivity, idempotency, annotations, approval keys and wrapped endpoints where present, and input/output schemas.

### edit_video

Change the video's timeline from an instruction, e.g. "make chapter 4 faster", "cut every silence over 900 ms", "add a title card before chapter 8". propose: a text job turns the instruction into edits (asynchronous; poll get_job: result.edits lists each with its op, a label and what it would change now; result.dropped what could not be done; ai.manual=true asks you for a VideoEditPlan answer; a provider run spends the user's credits). apply: the job's edits, or `ops` (a subset, or changed: pauses {chapterId|null, maxPauseMs, pauseScale}, holds {chapterId|null, holdMs|null}, shot {panelId, disabled, motion, fade}, card {which intro|outro|chapter, chapterId, card {title, subtitle, durationMs}|null}, scene_fades {on}); waits for the user's approval. Existing art and audio only: nothing is drawn or voiced.

- **Scopes:** `generations:run` — per action, see description
- **Sensitivity:** sensitive-write (the most sensitive action; each call is classified by what it does)
- **Idempotent:** no — accepts `idempotencyKey`
- **Annotations:** readOnly=false, destructive=true, idempotent=false, openWorld=false
- **Approval action keys:** `video.edit_propose`, `video.edit_apply`
- **Wraps:** `POST /api/projects/:projectId/video-edits`, `POST /api/projects/:projectId/video-edits/:jobId/apply`

<details><summary>Input schema</summary>

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "action": {
      "type": "string",
      "enum": [
        "propose",
        "apply"
      ]
    },
    "projectId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "instruction": {
      "description": "propose: what to change, in words.",
      "type": "string",
      "minLength": 3,
      "maxLength": 2000
    },
    "jobId": {
      "description": "apply: the propose job.",
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "ops": {
      "description": "apply: the edits to apply; left out, all proposed.",
      "maxItems": 60,
      "type": "array",
      "items": {
        "oneOf": [
          {
            "type": "object",
            "properties": {
              "op": {
                "type": "string",
                "const": "pauses"
              },
              "chapterId": {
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
              "maxPauseMs": {
                "anyOf": [
                  {
                    "type": "integer",
                    "minimum": 0,
                    "maximum": 10000
                  },
                  {
                    "type": "null"
                  }
                ]
              },
              "pauseScale": {
                "anyOf": [
                  {
                    "type": "number",
                    "minimum": 0,
                    "maximum": 4
                  },
                  {
                    "type": "null"
                  }
                ]
              }
            },
            "required": [
              "op",
              "chapterId",
              "maxPauseMs",
              "pauseScale"
            ]
          },
          {
            "type": "object",
            "properties": {
              "op": {
                "type": "string",
                "const": "holds"
              },
              "chapterId": {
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
              "holdMs": {
                "anyOf": [
                  {
                    "type": "integer",
                    "minimum": 500,
                    "maximum": 60000
                  },
                  {
                    "type": "null"
                  }
                ]
              }
            },
            "required": [
              "op",
              "chapterId",
              "holdMs"
            ]
          },
          {
            "type": "object",
            "properties": {
              "op": {
                "type": "string",
                "const": "shot"
              },
              "panelId": {
                "type": "string",
                "format": "uuid",
                "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
              },
              "disabled": {
                "type": "boolean"
              },
              "motion": {
                "type": "string",
                "enum": [
                  "auto",
                  "static",
                  "pan-left",
                  "pan-right",
                  "pan-up",
                  "pan-down",
                  "push-in",
                  "pull-out"
                ]
              },
              "fade": {
                "type": "string",
                "enum": [
                  "auto",
                  "on",
                  "off"
                ]
              }
            },
            "required": [
              "op",
              "panelId"
            ]
          },
          {
            "type": "object",
            "properties": {
              "op": {
                "type": "string",
                "const": "card"
              },
              "which": {
                "type": "string",
                "enum": [
                  "intro",
                  "outro",
                  "chapter"
                ]
              },
              "chapterId": {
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
              "card": {
                "anyOf": [
                  {
                    "type": "object",
                    "properties": {
                      "title": {
                        "default": "",
                        "type": "string",
                        "maxLength": 120
                      },
                      "subtitle": {
                        "default": "",
                        "type": "string",
                        "maxLength": 200
                      },
                      "durationMs": {
                        "default": 3000,
                        "type": "integer",
                        "minimum": 1000,
                        "maximum": 15000
                      }
                    }
                  },
                  {
                    "type": "null"
                  }
                ]
              }
            },
            "required": [
              "op",
              "which",
              "chapterId",
              "card"
            ]
          },
          {
            "type": "object",
            "properties": {
              "op": {
                "type": "string",
                "const": "scene_fades"
              },
              "on": {
                "type": "boolean"
              }
            },
            "required": [
              "op",
              "on"
            ]
          }
        ]
      }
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
    "projectId"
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

### export_targets

Platform presets for exports (YouTube, Shorts, TikTok, Reels, Instagram carousel, WEBTOON Canvas, Tapas, KDP, PDF). list: each target's export kind, the options it sets, its limits (length, file and image sizes, image count, strip image height, page count) and notes on safe areas, naming and codecs. check: a target against the project before exporting (chapterId, else the whole project; durationMs for a Shorts cut's length, images for a carousel's slides). Pass `target` to create_export to have the files checked once made (the job's result.targetCheck). Read-only.

- **Scopes:** `exports:read`
- **Sensitivity:** read
- **Idempotent:** yes
- **Annotations:** readOnly=true, destructive=false, idempotent=true, openWorld=false

- **Wraps:** `GET /api/export-targets`, `GET /api/projects/:projectId/export-targets/:key/check`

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
        "check"
      ]
    },
    "projectId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "key": {
      "type": "string",
      "maxLength": 40
    },
    "chapterId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "minHoldMs": {
      "type": "integer",
      "minimum": 500,
      "maximum": 30000
    },
    "durationMs": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
    },
    "images": {
      "type": "integer",
      "minimum": 0,
      "maximum": 1000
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

### get_accessibility

check: for a chapter or the project, without AI — how many panels have alt text written by hand (the rest are described from their beat, words and sounds; set one with update_panel altText), panels with nothing to describe them by, comic pages whose panel order differs from where the panels sit (with the order a reader takes), and lettering too faint (WCAG contrast under 4.5) or too small for the format. transcript: the narration as one Markdown text, chapter by chapter, in a language. Read-only.

- **Scopes:** `chapters:read`
- **Sensitivity:** read
- **Idempotent:** yes
- **Annotations:** readOnly=true, destructive=false, idempotent=true, openWorld=false

- **Wraps:** `GET /api/projects/:projectId/accessibility`, `GET /api/projects/:projectId/transcript`

<details><summary>Input schema</summary>

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "action": {
      "type": "string",
      "enum": [
        "check",
        "transcript"
      ]
    },
    "projectId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "chapterId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "language": {
      "type": "string",
      "minLength": 2,
      "maxLength": 16
    }
  },
  "required": [
    "action",
    "projectId"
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

### get_provenance

Where an output comes from, for a chapter or the whole project: the app build, story revision, each panel's artwork with the job, provider, model, template version, prompt hash and prompt-lab rules that made it (or the upload or tool), the references the panels draw on with their licence notes, narration voices, lettering fonts and their licences, each panel's video clip (provider, model, job, prompt hash, parts) and the music bed with its licence note. format md: a page a person reads. create_export with provenance=true ships the same record with the files. Read-only.

- **Scopes:** `exports:read`
- **Sensitivity:** read
- **Idempotent:** yes
- **Annotations:** readOnly=true, destructive=false, idempotent=true, openWorld=false

- **Wraps:** `GET /api/projects/:projectId/provenance`

<details><summary>Input schema</summary>

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "projectId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "chapterId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "format": {
      "default": "json",
      "type": "string",
      "enum": [
        "json",
        "md"
      ]
    }
  },
  "required": [
    "projectId"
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

