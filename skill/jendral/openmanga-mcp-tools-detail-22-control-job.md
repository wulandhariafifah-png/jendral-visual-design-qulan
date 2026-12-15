# OpenManga MCP tools — detail 22: control_job, estimate_bulk_generation, run_bulk_generation, manage_batch, generate_cover

Verbatim sections from the generated upstream MCP catalogue; each gives description, scopes, sensitivity, idempotency, annotations, approval keys and wrapped endpoints where present, and input/output schemas.

### control_job

cancel: stop a queued job (a running one is asked to stop). Works for generation, narration audio and export jobs. retry: run a failed or cancelled generation again as a NEW job (follow the returned job); retrying a provider job spends credits again (may need approval), retrying a manual job does not.

- **Scopes:** `generations:run`
- **Sensitivity:** spend (the most sensitive action; each call is classified by what it does)
- **Idempotent:** no — accepts `idempotencyKey`
- **Annotations:** readOnly=false, destructive=false, idempotent=false, openWorld=false
- **Approval action keys:** `job.cancel`, `generation.retry`
- **Wraps:** `POST /api/generations/:id/cancel`, `POST /api/generations/:id/retry`, `POST /api/audio-jobs/:id/cancel`, `POST /api/exports/:id/cancel`

<details><summary>Input schema</summary>

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "jobId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "action": {
      "type": "string",
      "enum": [
        "cancel",
        "retry"
      ]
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
    "jobId",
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

### estimate_bulk_generation

Count and price image generation for a page, scene, chapter, list of panels, or every location/prop reference, WITHOUT starting anything: how many would run, how many are skipped and why, estimated USD, the provider/model, the project budget, a preflight report and credential readiness. Returns an estimateToken: pass it to run_bulk_generation to start exactly this. Read-only.

- **Scopes:** `generations:read`
- **Sensitivity:** read
- **Idempotent:** yes
- **Annotations:** readOnly=true, destructive=false, idempotent=true, openWorld=false

- **Wraps:** `POST /api/projects/:projectId/generations/bulk (confirm=false)`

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
    "scope": {
      "type": "object",
      "properties": {
        "pageId": {
          "type": "string",
          "format": "uuid",
          "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
        },
        "sceneId": {
          "type": "string",
          "format": "uuid",
          "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
        },
        "chapterId": {
          "type": "string",
          "format": "uuid",
          "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
        },
        "panelIds": {
          "maxItems": 500,
          "type": "array",
          "items": {
            "type": "string",
            "format": "uuid",
            "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
          }
        },
        "references": {
          "description": "One reference image for every location or every prop",
          "type": "string",
          "enum": [
            "location",
            "prop"
          ]
        }
      },
      "description": "Exactly one of pageId, sceneId, chapterId, panelIds, references."
    },
    "onlyMissing": {
      "default": true,
      "description": "Skip panels that already have artwork (default true).",
      "type": "boolean"
    },
    "batch": {
      "default": false,
      "description": "Provider batch API: half price, results within 24h.",
      "type": "boolean"
    },
    "ai": {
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
  "required": [
    "projectId",
    "scope"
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
    "count": {
      "type": "number"
    },
    "estimatedUsd": {
      "type": [
        "number",
        "null"
      ]
    },
    "estimateToken": {
      "type": "string"
    }
  },
  "required": [
    "count",
    "estimatedUsd",
    "estimateToken"
  ],
  "additionalProperties": {}
}
```

</details>

### run_bulk_generation

Start the image generation you estimated with estimate_bulk_generation (same arguments plus its estimateToken). Spends the user's image-provider credits: always a spend action (may need approval). Re-estimates first; if the count, price, provider or model changed it refuses with estimate_changed and the new estimate, so nothing more is spent than was shown. Respects the project budget (402 budget_exceeded); allowOverBudget only when the user explicitly chose to exceed it. The server's monthly ceiling (402 instance_budget_exceeded) has no override. Asynchronous: returns a batchId and jobs; follow with manage_batch status or list_jobs.

- **Scopes:** `generations:run`
- **Sensitivity:** spend (the most sensitive action; each call is classified by what it does)
- **Idempotent:** no — accepts `idempotencyKey`
- **Annotations:** readOnly=false, destructive=false, idempotent=false, openWorld=false
- **Approval action keys:** `generation.bulk`, `generation.bulk_over_budget`
- **Wraps:** `POST /api/projects/:projectId/generations/bulk (confirm=true)`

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
    "scope": {
      "type": "object",
      "properties": {
        "pageId": {
          "type": "string",
          "format": "uuid",
          "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
        },
        "sceneId": {
          "type": "string",
          "format": "uuid",
          "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
        },
        "chapterId": {
          "type": "string",
          "format": "uuid",
          "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
        },
        "panelIds": {
          "maxItems": 500,
          "type": "array",
          "items": {
            "type": "string",
            "format": "uuid",
            "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
          }
        },
        "references": {
          "description": "One reference image for every location or every prop",
          "type": "string",
          "enum": [
            "location",
            "prop"
          ]
        }
      },
      "description": "Exactly one of pageId, sceneId, chapterId, panelIds, references."
    },
    "onlyMissing": {
      "default": true,
      "description": "Skip panels that already have artwork (default true).",
      "type": "boolean"
    },
    "batch": {
      "default": false,
      "description": "Provider batch API: half price, results within 24h.",
      "type": "boolean"
    },
    "ai": {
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
    },
    "estimateToken": {
      "type": "string",
      "minLength": 8,
      "maxLength": 64
    },
    "allowOverBudget": {
      "default": false,
      "description": "Only when the user explicitly chose to go over the project budget.",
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
    "projectId",
    "scope",
    "estimateToken"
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
    "batchId": {
      "type": [
        "string",
        "null"
      ]
    },
    "jobs": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {},
        "additionalProperties": {}
      }
    }
  },
  "required": [
    "batchId",
    "jobs"
  ],
  "additionalProperties": {}
}
```

</details>

### manage_batch

list: a project's active and recent bulk batches (needs projectId). status: one batch's progress. pause: not-yet-started jobs stop, running ones finish. resume: continue a paused batch (resumes spending; may need approval). poll: ask the worker to check provider batches now. cancel: cancel all not-yet-started jobs of the batch (sensitive when many would be lost).

- **Scopes:** `generations:read`, `generations:run` — per action, see description
- **Sensitivity:** spend (the most sensitive action; each call is classified by what it does)
- **Idempotent:** no
- **Annotations:** readOnly=false, destructive=false, idempotent=false, openWorld=false
- **Approval action keys:** `batch.pause`, `batch.resume`, `batch.poll`, `batch.cancel`
- **Wraps:** `GET /api/projects/:projectId/generations/batches`, `GET /api/generations/batches/:batchId`, `POST /api/generations/batches/:batchId/pause`, `POST /api/generations/batches/:batchId/resume`, `POST /api/generations/batches/:batchId/poll`, `POST /api/generations/batches/:batchId/cancel`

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
        "status",
        "pause",
        "resume",
        "poll",
        "cancel"
      ]
    },
    "projectId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "batchId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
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

### generate_cover

Queue cover artwork for a project (the title is composited by the app, not drawn by the model). Spends image-provider credits (may need approval). Asynchronous: returns a job; poll get_job.

- **Scopes:** `generations:run`
- **Sensitivity:** spend (the most sensitive action; each call is classified by what it does)
- **Idempotent:** no — accepts `idempotencyKey`
- **Annotations:** readOnly=false, destructive=false, idempotent=false, openWorld=false
- **Approval action keys:** `project.cover`
- **Wraps:** `POST /api/projects/:projectId/cover`

<details><summary>Input schema</summary>

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "title": {
      "type": "string",
      "maxLength": 200
    },
    "subtitle": {
      "default": "",
      "type": "string",
      "maxLength": 300
    },
    "composition": {
      "default": "",
      "type": "string",
      "maxLength": 2000
    },
    "characterIds": {
      "default": [],
      "maxItems": 6,
      "type": "array",
      "items": {
        "type": "string",
        "format": "uuid",
        "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
      }
    },
    "projectId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "ai": {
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
    "title",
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
    "job": {
      "type": "object",
      "properties": {},
      "additionalProperties": {}
    }
  },
  "required": [
    "job"
  ],
  "additionalProperties": {}
}
```

</details>

