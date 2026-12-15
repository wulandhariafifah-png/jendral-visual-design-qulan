# OpenManga MCP tools — detail 29: get_staleness, get_project_health, keep_publishing_text, keep_stale_chapter, start_production_run

Verbatim sections from the generated upstream MCP catalogue; each gives description, scopes, sensitivity, idempotency, annotations, approval keys and wrapped endpoints where present, and input/output schemas.

### get_staleness

What is out of date in a project along story → plan → prompts → art → narration → audio → render, stage by stage: a count and a note each (a story revised after its analysis, chapters without a plan, pages without prepared prompts, panels without artwork or edited after it, chapters without narration, segments without current audio, a whole-project video older than what it is drawn from). Also stalePlans (chapters with pages whose text changed after they were planned) and staleNarration (chapters whose text or panels changed after their narration was written), with page, panel, drawn-panel and narration-line counts: these are never redone on their own; for each, keep it with keep_stale_chapter, or redo it with run_chapter_plan replace=true (replaces its pages and artwork) or run_narration_generation replace=true. Also publishing: the YouTube text and the thumbnail headline, flagged (stale, with reasons) when the title, the chapters or the rendered video changed after they were written; never regenerated on their own: the user regenerates them (Exports → YouTube package in the app; a new headline is settings.thumbnail.title via update_project) or they are kept with keep_publishing_text. update_production runs only the stale steps. Read-only.

- **Scopes:** `projects:read`
- **Sensitivity:** read
- **Idempotent:** yes
- **Annotations:** readOnly=true, destructive=false, idempotent=true, openWorld=false

- **Wraps:** `GET /api/projects/:projectId/staleness`, `GET /api/projects/:projectId/staleness/why`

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
    "why": {
      "default": false,
      "description": "Also explain each stage item by item (why: per stage, each chapter or panel behind the count, what changed under it and what an update would redo)",
      "type": "boolean"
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
    "stages": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {},
        "additionalProperties": {}
      }
    },
    "stalePlans": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {},
        "additionalProperties": {}
      }
    },
    "staleNarration": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {},
        "additionalProperties": {}
      }
    },
    "publishing": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {},
        "additionalProperties": {}
      }
    },
    "why": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {},
        "additionalProperties": {}
      }
    }
  },
  "required": [
    "stages",
    "stalePlans",
    "staleNarration",
    "publishing"
  ],
  "additionalProperties": {}
}
```

</details>

### get_project_health

A project's health in one report: verdict.ready (ready to publish) or verdict.blocking (how many blocking issues), and items, each with a count, a severity (block: not ready while it stands; info: worth knowing) and the app page where it is fixed: export readiness (panels without artwork, chapters without or with patchy narration, segments without audio, superseded versions), a missing or out-of-date video, panels that failed a visual check, what is out of date (as get_staleness), the YouTube text and thumbnail headline, jobs still running and failed ones, open comment threads; plus spend against the budget and disk use. Read-only.

- **Scopes:** `projects:read`
- **Sensitivity:** read
- **Idempotent:** yes
- **Annotations:** readOnly=true, destructive=false, idempotent=true, openWorld=false

- **Wraps:** `GET /api/projects/:projectId/health`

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
    "verdict": {
      "type": "object",
      "properties": {},
      "additionalProperties": {}
    },
    "items": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {},
        "additionalProperties": {}
      }
    },
    "spend": {
      "type": "object",
      "properties": {},
      "additionalProperties": {}
    },
    "disk": {
      "type": "object",
      "properties": {},
      "additionalProperties": {}
    }
  },
  "required": [
    "verdict",
    "items",
    "spend",
    "disk"
  ],
  "additionalProperties": {}
}
```

</details>

### keep_publishing_text

Keep the YouTube text (item=youtube_text) or the thumbnail headline (item=thumbnail) as it is although get_staleness flags it as possibly out of date (the title, the chapters or the video changed after it was written): records what it is current for, so it is no longer flagged. Nothing is regenerated.

- **Scopes:** `projects:write`
- **Sensitivity:** write (the most sensitive action; each call is classified by what it does)
- **Idempotent:** yes
- **Annotations:** readOnly=false, destructive=false, idempotent=true, openWorld=false
- **Approval action keys:** `project.keep_current`
- **Wraps:** `POST /api/projects/:projectId/keep-current`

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
    "item": {
      "type": "string",
      "enum": [
        "youtube_text",
        "thumbnail"
      ]
    }
  },
  "required": [
    "projectId",
    "item"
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

### keep_stale_chapter

Keep a chapter's current plan (stage=plan) or narration (stage=narration) although what it was made from changed since (get_staleness lists them as stalePlans / staleNarration, and a production run waits at a review for them): it is then no longer out of date, and nothing is regenerated. The alternative is redoing it: run_chapter_plan with replace=true (replaces the chapter's pages and artwork) or run_narration_generation with replace=true. Continue the waiting run with continue_production_run when every chapter is decided.

- **Scopes:** `chapters:write`
- **Sensitivity:** write (the most sensitive action; each call is classified by what it does)
- **Idempotent:** yes
- **Annotations:** readOnly=false, destructive=false, idempotent=true, openWorld=false
- **Approval action keys:** `chapter.keep`
- **Wraps:** `POST /api/chapters/:id/keep`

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
    "stage": {
      "type": "string",
      "enum": [
        "plan",
        "narration"
      ]
    }
  },
  "required": [
    "chapterId",
    "stage"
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

### start_production_run

Run the whole pipeline for a project (analysis, references, chapter plans, prompts, artwork, narration, audio, thumbnail, the video and its YouTube package), reusing whatever exists and pausing at review steps. Spends the user's provider credits, up to the project's budget cap, unattended between reviews: always a spend action (may need approval). Needs a budget cap on the project; one run at a time per project. Price it first with estimate_production_run. Follow it with get_production_run, and continue_production_run at each review. Needs generations:run, story:write, library:write, chapters:write, panels:write and narration:write (and exports:create to start one that renders or prepares a YouTube package), since the run does each of those steps.

- **Scopes:** `generations:run` — per action, see description
- **Sensitivity:** spend (the most sensitive action; each call is classified by what it does)
- **Idempotent:** no — accepts `idempotencyKey`
- **Annotations:** readOnly=false, destructive=false, idempotent=false, openWorld=false
- **Approval action keys:** `production.run`
- **Wraps:** `POST /api/projects/:projectId/production-runs`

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
    "reviewGates": {
      "default": true,
      "description": "Pause for the user after the analysis, after the references and before the final render.",
      "type": "boolean"
    },
    "preparePrompts": {
      "default": true,
      "description": "Prepare panel prompts with the text model before drawing.",
      "type": "boolean"
    },
    "render": {
      "default": true,
      "description": "Render the video at the end.",
      "type": "boolean"
    },
    "youtube": {
      "description": "Also write the YouTube text and export the package (default: film projects).",
      "type": "boolean"
    },
    "ai": {
      "description": "The provider keys the run uses.",
      "type": "object",
      "properties": {
        "text": {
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
        "image": {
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
    "run": {
      "type": "object",
      "properties": {},
      "additionalProperties": {}
    }
  },
  "required": [
    "run"
  ],
  "additionalProperties": {}
}
```

</details>

