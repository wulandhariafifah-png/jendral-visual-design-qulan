# OpenManga MCP tools — detail 12: manage_reference_board, list_chapters, translate_lettering, get_chapter_source, get_chapter

Verbatim sections from the generated upstream MCP catalogue; each gives description, scopes, sensitivity, idempotency, annotations, approval keys and wrapped endpoints where present, and input/output schemas.

### manage_reference_board

The project's reference board: collected images for mood and look. list: the images with their notes and newest description. add: put an image already in the project on the board (assetId; uploading a new one needs the OpenManga UI). note: edit an item's note. remove: take it off the board (the image stays in the project). use: drop it onto something — target character|outfit|location|prop (versionId; outfitId for an outfit; locationStateId for one of a location's states) or style (styleId) makes a draft reference to approve like any other; target guide (panelId, strength loose|strict) makes it the panel's layout guide. To describe one aspect of a board image, use the image's assetId with the describe tools.

- **Scopes:** `library:write` — per action, see description
- **Sensitivity:** write (the most sensitive action; each call is classified by what it does)
- **Idempotent:** no
- **Annotations:** readOnly=false, destructive=false, idempotent=false, openWorld=false
- **Approval action keys:** `board.add`, `board.update`, `board.remove`, `board.use`
- **Wraps:** `GET /api/projects/:projectId/board`, `POST /api/projects/:projectId/board`, `PATCH /api/board-items/:id`, `DELETE /api/board-items/:id`, `POST /api/board-items/:id/use`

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
        "add",
        "note",
        "remove",
        "use"
      ]
    },
    "projectId": {
      "description": "For list and add.",
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "id": {
      "description": "The board item, for note, remove and use.",
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "assetId": {
      "description": "For add: an image of the project.",
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "note": {
      "type": "string",
      "maxLength": 1000
    },
    "use": {
      "description": "For use: where it goes.",
      "oneOf": [
        {
          "type": "object",
          "properties": {
            "target": {
              "type": "string",
              "const": "character"
            },
            "versionId": {
              "type": "string",
              "format": "uuid",
              "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
            }
          },
          "required": [
            "target",
            "versionId"
          ]
        },
        {
          "type": "object",
          "properties": {
            "target": {
              "type": "string",
              "const": "outfit"
            },
            "versionId": {
              "type": "string",
              "format": "uuid",
              "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
            },
            "outfitId": {
              "type": "string",
              "format": "uuid",
              "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
            }
          },
          "required": [
            "target",
            "versionId",
            "outfitId"
          ]
        },
        {
          "type": "object",
          "properties": {
            "target": {
              "type": "string",
              "const": "location"
            },
            "versionId": {
              "type": "string",
              "format": "uuid",
              "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
            },
            "locationStateId": {
              "type": "string",
              "format": "uuid",
              "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
            }
          },
          "required": [
            "target",
            "versionId"
          ]
        },
        {
          "type": "object",
          "properties": {
            "target": {
              "type": "string",
              "const": "prop"
            },
            "versionId": {
              "type": "string",
              "format": "uuid",
              "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
            }
          },
          "required": [
            "target",
            "versionId"
          ]
        },
        {
          "type": "object",
          "properties": {
            "target": {
              "type": "string",
              "const": "style"
            },
            "styleId": {
              "type": "string",
              "format": "uuid",
              "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
            }
          },
          "required": [
            "target",
            "styleId"
          ]
        },
        {
          "type": "object",
          "properties": {
            "target": {
              "type": "string",
              "const": "guide"
            },
            "panelId": {
              "type": "string",
              "format": "uuid",
              "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
            },
            "strength": {
              "default": "loose",
              "type": "string",
              "enum": [
                "loose",
                "strict"
              ]
            }
          },
          "required": [
            "target",
            "panelId"
          ]
        }
      ]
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

### list_chapters

A project's chapters in order, with scene/page/panel counts, how many panels have artwork, narration coverage and whether a plan exists. Read-only. Work chapter by chapter: get_chapter, then run_chapter_plan.

- **Scopes:** `chapters:read`
- **Sensitivity:** read
- **Idempotent:** yes
- **Annotations:** readOnly=true, destructive=false, idempotent=true, openWorld=false

- **Wraps:** `GET /api/projects/:projectId/chapters`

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
  "properties": {
    "chapters": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {},
        "additionalProperties": {}
      }
    }
  },
  "required": [
    "chapters"
  ]
}
```

</details>

### translate_lettering

A chapter's speech bubbles and on-page captions in another language, for a translated edition of the same art. get: every line with its original, its translation (or null), stale (the original changed since) and edited. translate: a text job translating them (asynchronous; poll get_job; ai.manual=true asks you for a LetteringTranslation answer; a provider run spends the user's credits). edit: lines [{sourceType, sourceId, text}] saved as hand edits (empty text removes one). Exports and page renders take `language` for the edition.

- **Scopes:** `chapters:read` — per action, see description
- **Sensitivity:** spend (the most sensitive action; each call is classified by what it does)
- **Idempotent:** no — accepts `idempotencyKey`
- **Annotations:** readOnly=false, destructive=false, idempotent=false, openWorld=false
- **Approval action keys:** `lettering.translate`, `lettering.edit`
- **Wraps:** `GET /api/chapters/:id/lettering`, `PUT /api/chapters/:id/lettering`, `POST /api/chapters/:id/lettering/translate`

<details><summary>Input schema</summary>

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "action": {
      "type": "string",
      "enum": [
        "get",
        "translate",
        "edit"
      ]
    },
    "chapterId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "language": {
      "type": "string",
      "minLength": 2,
      "maxLength": 16,
      "description": "The edition's language code, e.g. es, ja."
    },
    "lines": {
      "maxItems": 1000,
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "sourceType": {
            "type": "string",
            "enum": [
              "dialogue",
              "caption"
            ]
          },
          "sourceId": {
            "type": "string",
            "format": "uuid",
            "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
          },
          "text": {
            "type": "string",
            "maxLength": 1000
          }
        },
        "required": [
          "sourceType",
          "sourceId",
          "text"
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
    "batch": {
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
    "action",
    "chapterId",
    "language"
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

### get_chapter_source

Where a chapter's panels, scenes and narration lines come from in its text: the text the plan reads, each panel's character span (start/end), each scene's, the narration lines by panel, and where the chapter sits in the newest story revision. Panels whose text was revised after planning are `changed`, with `was` the text they were planned from: those are what a story revision affects. Traced without AI. Read-only.

- **Scopes:** `chapters:read`
- **Sensitivity:** read
- **Idempotent:** yes
- **Annotations:** readOnly=true, destructive=false, idempotent=true, openWorld=false

- **Wraps:** `GET /api/chapters/:id/source`

<details><summary>Input schema</summary>

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "chapterId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    }
  },
  "required": [
    "chapterId"
  ]
}
```

</details>

<details><summary>Output (<code>data</code>) schema</summary>

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "text": {
      "type": "string"
    },
    "panels": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {},
        "additionalProperties": {}
      }
    },
    "changed": {
      "type": "number"
    }
  },
  "required": [
    "text",
    "panels",
    "changed"
  ],
  "additionalProperties": {}
}
```

</details>

### get_chapter

One chapter: memory (summary, opening/closing state, continuity), scenes with their beats, and pages with panel counts. The source excerpt is cut to 2000 characters unless includeSource=true. Panels are listed by list_chapter_panels (paginated) and in detail by get_page / get_panel. Read-only.

- **Scopes:** `chapters:read`
- **Sensitivity:** read
- **Idempotent:** yes
- **Annotations:** readOnly=true, destructive=false, idempotent=true, openWorld=false

- **Wraps:** `GET /api/chapters/:id`

<details><summary>Input schema</summary>

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "chapterId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "includeSource": {
      "default": false,
      "type": "boolean"
    }
  },
  "required": [
    "chapterId"
  ]
}
```

</details>

<details><summary>Output (<code>data</code>) schema</summary>

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "chapter": {
      "type": "object",
      "properties": {},
      "additionalProperties": {}
    },
    "scenes": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {},
        "additionalProperties": {}
      }
    },
    "pages": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {},
        "additionalProperties": {}
      }
    }
  },
  "required": [
    "chapter",
    "scenes",
    "pages"
  ],
  "additionalProperties": {}
}
```

</details>

