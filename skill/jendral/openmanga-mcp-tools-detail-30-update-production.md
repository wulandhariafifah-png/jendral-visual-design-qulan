# OpenManga MCP tools — detail 30: update_production, get_production_run, continue_production_run, cancel_production_run, list_experts, manage_expert_chat

Verbatim sections from the generated upstream MCP catalogue; each gives description, scopes, sensitivity, idempotency, annotations, approval keys and wrapped endpoints where present, and input/output schemas.

### update_production

Run only what is out of date (see get_staleness), from the first stale stage on: a revised story is analysed again and the run then waits for the user to review the changes (get_story_analysis diff=true shows them; continue_production_run applies them keeping all existing work); chapters whose text changed after they were planned (or after their narration was written) are never redone on their own: the run waits at a review listing them (get_staleness stalePlans / staleNarration) until each is kept (keep_stale_chapter) or redone (run_chapter_plan / run_narration_generation with replace=true) and the run is continued; then missing plans, prompts and artwork, artwork whose panel was edited after it was drawn, narration, audio and the video, which re-encodes only the shots that changed. Spends the user's provider credits up to the project's budget cap: always a spend action (may need approval). Refused with 409 when nothing is out of date or a run is already going. Needs generations:run, story:write, library:write, chapters:write, panels:write and narration:write (and exports:create to start one that renders or prepares a YouTube package), since the run does each of those steps.

- **Scopes:** `generations:run` — per action, see description
- **Sensitivity:** spend (the most sensitive action; each call is classified by what it does)
- **Idempotent:** no — accepts `idempotencyKey`
- **Annotations:** readOnly=false, destructive=false, idempotent=false, openWorld=false
- **Approval action keys:** `production.update`
- **Wraps:** `POST /api/projects/:projectId/production-runs (update=true)`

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

### get_production_run

A project's recent production runs (newest first), or one run by runId: its status (running, waiting at a review, paused at the budget cap, completed, completed_with_warnings, failed, cancelled), the reason, every step with its status and note, warnings when it finished with unresolved items (failedJobs the run queued and nobody retried — retry them with control_job —, failedExports, and the project's panelsWithoutArt, segmentsWithoutAudio and panelsNeedingReview), and pendingJobs (how many queued jobs stopping it would cancel). Read-only.

- **Scopes:** `generations:read`
- **Sensitivity:** read
- **Idempotent:** yes
- **Annotations:** readOnly=true, destructive=false, idempotent=true, openWorld=false

- **Wraps:** `GET /api/production-runs/:id`, `GET /api/projects/:projectId/production-runs`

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
    "runId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    }
  }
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

### continue_production_run

Continue a run: past the review step it is waiting at (only after the user has reviewed what it asks for), after the budget cap was raised, or to retry the step that failed. The run then spends the user's provider credits again: always a spend action (may need approval). Needs generations:run, story:write, library:write, chapters:write, panels:write and narration:write (and exports:create to start one that renders or prepares a YouTube package), since the run does each of those steps.

- **Scopes:** `generations:run` — per action, see description
- **Sensitivity:** spend (the most sensitive action; each call is classified by what it does)
- **Idempotent:** no — accepts `idempotencyKey`
- **Annotations:** readOnly=false, destructive=false, idempotent=false, openWorld=false
- **Approval action keys:** `production.continue`
- **Wraps:** `POST /api/production-runs/:id/continue`

<details><summary>Input schema</summary>

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "runId": {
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
    "runId"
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

### cancel_production_run

Stop a production run. By default it also cancels what the run queued that has not started (generation jobs that are queued, in a provider batch, paused or waiting for an answer; queued narration audio; its export); get_production_run's pendingJobs says how many. Jobs already running at a provider finish, and the stopped run acts on nothing they return. jobs=false stops the run only and leaves its queued jobs to finish. Nothing made so far is removed.

- **Scopes:** `generations:run`
- **Sensitivity:** write (the most sensitive action; each call is classified by what it does)
- **Idempotent:** yes
- **Annotations:** readOnly=false, destructive=false, idempotent=true, openWorld=false
- **Approval action keys:** `production.cancel`
- **Wraps:** `POST /api/production-runs/:id/cancel`

<details><summary>Input schema</summary>

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "runId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "jobs": {
      "default": true,
      "description": "Also cancel the run's queued jobs (default). false stops the orchestration only.",
      "type": "boolean"
    }
  },
  "required": [
    "runId"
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

### list_experts

The experts available to the user (built-in writing/art/story consultants and their own) and, with chats=true, their existing chats (most recent first; chats about projects this connection cannot see are left out). Read-only.

- **Scopes:** `experts:use`
- **Sensitivity:** read
- **Idempotent:** yes
- **Annotations:** readOnly=true, destructive=false, idempotent=true, openWorld=false

- **Wraps:** `GET /api/experts`, `GET /api/expert-chats`

<details><summary>Input schema</summary>

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "chats": {
      "default": false,
      "type": "boolean"
    },
    "limit": {
      "default": 25,
      "type": "integer",
      "minimum": 1,
      "maximum": 100
    }
  }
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

### manage_expert_chat

create: start a chat with an expert (built-in key or own expert id), optionally about a project. get: the chat and its latest messages (paginated from the newest; `before` = number of newest messages to skip). rename. delete (delete class).

- **Scopes:** `experts:use`
- **Sensitivity:** delete (the most sensitive action; each call is classified by what it does)
- **Idempotent:** no
- **Annotations:** readOnly=false, destructive=true, idempotent=false, openWorld=false
- **Approval action keys:** `expert_chat.create`, `expert_chat.rename`, `expert_chat.delete`
- **Wraps:** `POST /api/expert-chats`, `GET /api/expert-chats/:id`, `PATCH /api/expert-chats/:id`, `DELETE /api/expert-chats/:id`

<details><summary>Input schema</summary>

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "action": {
      "type": "string",
      "enum": [
        "create",
        "get",
        "rename",
        "delete"
      ]
    },
    "chatId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "create": {
      "type": "object",
      "properties": {
        "expert": {
          "type": "string",
          "minLength": 1,
          "maxLength": 100
        },
        "projectId": {
          "default": null,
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
        }
      },
      "required": [
        "expert"
      ]
    },
    "title": {
      "type": "string",
      "minLength": 1,
      "maxLength": 200
    },
    "limit": {
      "default": 20,
      "type": "integer",
      "minimum": 1,
      "maximum": 100
    },
    "before": {
      "default": 0,
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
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

