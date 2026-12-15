# OpenManga MCP tools — detail 21: manage_assets, asset_library, list_jobs, get_job, get_manual_prompt, submit_manual_answer

Verbatim sections from the generated upstream MCP catalogue; each gives description, scopes, sensitivity, idempotency, annotations, approval keys and wrapped endpoints where present, and input/output schemas.

### manage_assets

The project's stored images and files, as the app's Assets and Trash pages show them. list: newest first (trash=true lists the trash instead; type filters, e.g. panel_art, reference, cover, audio). trash: move an asset to trash (not one that is a panel's active artwork or locked; delete class). restore: bring it back from trash. delete: PERMANENTLY delete an asset that is already in trash, with its file (not a locked reference; cannot be undone; delete class). Panel artwork versions and reference images also have their own trash actions (manage_panel_artwork, manage_references).

- **Scopes:** `projects:read`, `projects:write` — per action, see description
- **Sensitivity:** delete (the most sensitive action; each call is classified by what it does)
- **Idempotent:** no
- **Annotations:** readOnly=false, destructive=true, idempotent=false, openWorld=false
- **Approval action keys:** `asset.trash`, `asset.restore`, `asset.delete`
- **Wraps:** `GET /api/projects/:projectId/assets`, `POST /api/assets/:id/trash`, `POST /api/assets/:id/restore`, `DELETE /api/assets/:id`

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
        "trash",
        "restore",
        "delete"
      ]
    },
    "projectId": {
      "description": "For list.",
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "assetId": {
      "description": "For trash, restore, delete.",
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "trash": {
      "default": false,
      "description": "list: the trash instead of live assets.",
      "type": "boolean"
    },
    "type": {
      "description": "list: only this asset type.",
      "type": "string",
      "maxLength": 40
    },
    "limit": {
      "default": 50,
      "type": "integer",
      "minimum": 1,
      "maximum": 200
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

### asset_library

The asset library. search: the project's files with their tags, collections and favourite mark, filtered by q (name, type or tag), type, tag, collection, favourite, characterId / locationId / propId (its reference images and the panels it is drawn in), source (generated, uploaded, derived), model, from / to (dates); view unused (images nothing uses) or duplicates (the same file stored twice). get: one asset with where it came from (job, model, template, upload name, tool) and what uses it. similar: images that look like it, scored 0–1 (no AI). mark: set an asset's tags, collections, favourite or licence note (shown in provenance records). bulk: tag, untag, collect, uncollect, favourite, unfavourite, trash or restore many (trash may need approval).

- **Scopes:** `projects:read` — per action, see description
- **Sensitivity:** delete (the most sensitive action; each call is classified by what it does)
- **Idempotent:** no
- **Annotations:** readOnly=false, destructive=true, idempotent=false, openWorld=false
- **Approval action keys:** `asset.mark`, `asset.bulk`
- **Wraps:** `GET /api/projects/:projectId/assets`, `GET /api/assets/:id`, `GET /api/assets/:id/similar`, `PUT /api/assets/:id/marks`, `POST /api/projects/:projectId/assets/bulk`

<details><summary>Input schema</summary>

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "action": {
      "type": "string",
      "enum": [
        "search",
        "get",
        "similar",
        "mark",
        "bulk"
      ]
    },
    "projectId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "assetId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "filters": {
      "type": "object",
      "properties": {
        "q": {
          "type": "string",
          "maxLength": 200
        },
        "type": {
          "type": "string",
          "maxLength": 40
        },
        "tag": {
          "type": "string",
          "maxLength": 60
        },
        "collection": {
          "type": "string",
          "maxLength": 60
        },
        "favourite": {
          "type": "boolean"
        },
        "characterId": {
          "type": "string",
          "format": "uuid",
          "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
        },
        "locationId": {
          "type": "string",
          "format": "uuid",
          "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
        },
        "propId": {
          "type": "string",
          "format": "uuid",
          "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
        },
        "source": {
          "type": "string",
          "enum": [
            "generated",
            "uploaded",
            "derived"
          ]
        },
        "model": {
          "type": "string",
          "maxLength": 120
        },
        "from": {
          "type": "string",
          "maxLength": 10
        },
        "to": {
          "type": "string",
          "maxLength": 10
        },
        "view": {
          "type": "string",
          "enum": [
            "unused",
            "duplicates"
          ]
        },
        "limit": {
          "default": 50,
          "type": "integer",
          "minimum": 1,
          "maximum": 200
        }
      }
    },
    "marks": {
      "type": "object",
      "properties": {
        "tags": {
          "maxItems": 50,
          "type": "array",
          "items": {
            "type": "string",
            "maxLength": 60
          }
        },
        "collections": {
          "maxItems": 50,
          "type": "array",
          "items": {
            "type": "string",
            "maxLength": 60
          }
        },
        "favourite": {
          "type": "boolean"
        },
        "licence": {
          "anyOf": [
            {
              "type": "object",
              "properties": {
                "text": {
                  "type": "string",
                  "maxLength": 500
                },
                "url": {
                  "type": "string",
                  "format": "uri"
                }
              },
              "required": [
                "text"
              ]
            },
            {
              "type": "null"
            }
          ]
        }
      }
    },
    "bulk": {
      "type": "object",
      "properties": {
        "ids": {
          "minItems": 1,
          "maxItems": 500,
          "type": "array",
          "items": {
            "type": "string",
            "format": "uuid",
            "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
          }
        },
        "action": {
          "type": "string",
          "enum": [
            "tag",
            "untag",
            "collect",
            "uncollect",
            "favourite",
            "unfavourite",
            "trash",
            "restore"
          ]
        },
        "value": {
          "type": "string",
          "maxLength": 60
        }
      },
      "required": [
        "ids",
        "action"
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

### list_jobs

A project's AI generation jobs, newest first, with status counts. Filter by status (comma-separated: queued, awaiting_input, processing, completed, failed, cancelled), kind, targetId or batchId. Paginate with `cursor` (nextCursor from the previous page). Prompts are not included (get_manual_prompt / get_job detail). Read-only.

- **Scopes:** `generations:read`
- **Sensitivity:** read
- **Idempotent:** yes
- **Annotations:** readOnly=true, destructive=false, idempotent=true, openWorld=false

- **Wraps:** `GET /api/projects/:projectId/generations`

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
    "status": {
      "type": "string",
      "maxLength": 100
    },
    "kind": {
      "type": "string",
      "maxLength": 100
    },
    "targetId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "batchId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "limit": {
      "default": 25,
      "type": "integer",
      "minimum": 1,
      "maximum": 100
    },
    "cursor": {
      "type": "string",
      "maxLength": 100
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
    "jobs": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {},
        "additionalProperties": {}
      }
    },
    "counts": {
      "type": "object",
      "properties": {},
      "additionalProperties": {}
    },
    "nextCursor": {
      "type": [
        "string",
        "null"
      ]
    }
  },
  "required": [
    "jobs",
    "counts",
    "nextCursor"
  ]
}
```

</details>

### get_job

Poll any job by id: generation (text or image), narration audio, or export/import. status: queued/submitted/processing = still running (poll again after a few seconds, not in a tight loop); awaiting_input = a manual job waiting for your answer (get_manual_prompt); completed/failed/cancelled = final. Completed exports include their files. detail=true adds a generation's inputs, outputs, usage and cost. Read-only.

- **Scopes:** `generations:read`
- **Sensitivity:** read
- **Idempotent:** yes
- **Annotations:** readOnly=true, destructive=false, idempotent=true, openWorld=false

- **Wraps:** `GET /api/jobs/:id`, `GET /api/generations/:id`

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
    "detail": {
      "default": false,
      "type": "boolean"
    }
  },
  "required": [
    "jobId"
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
    "type": {
      "type": "string"
    },
    "job": {
      "type": "object",
      "properties": {},
      "additionalProperties": {}
    }
  },
  "required": [
    "type",
    "job"
  ],
  "additionalProperties": {}
}
```

</details>

### get_manual_prompt

For a manual (paste-mode) job that is awaiting_input: the exact compiled prompt a provider would have been sent, the answer format for this question (a commented interface with every field), a valid example answer, how many answers were given so far, the last validation error if the previous answer was rejected, and the images the question is about (as image content). Write your answer as ONE JSON object matching the format and send it with submit_manual_answer. Read-only.

- **Scopes:** `generations:read`
- **Sensitivity:** read
- **Idempotent:** yes
- **Annotations:** readOnly=true, destructive=false, idempotent=true, openWorld=false

- **Wraps:** `GET /api/generations/:id/manual`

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
    "includeImages": {
      "default": true,
      "type": "boolean"
    }
  },
  "required": [
    "jobId"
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

### submit_manual_answer

Answer the question a manual (paste-mode) job is waiting for. OpenManga validates it exactly as a provider's reply (schema and the job's own checks) and applies it. Asynchronous: the job is requeued; poll get_job. It then completes, asks the next question (awaiting_input again — a chapter plan asks one per scene), or goes back to awaiting_input with lastError when the answer was rejected: fix only what the error names and resubmit. No provider is used and nothing is spent.

- **Scopes:** `generations:run`
- **Sensitivity:** write (the most sensitive action; each call is classified by what it does)
- **Idempotent:** no
- **Annotations:** readOnly=false, destructive=false, idempotent=false, openWorld=false
- **Approval action keys:** `generation.manual_answer`
- **Wraps:** `POST /api/generations/:id/manual`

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
    "answer": {
      "anyOf": [
        {
          "type": "string",
          "minLength": 1,
          "maxLength": 2000000
        },
        {
          "type": "object",
          "propertyNames": {
            "type": "string"
          },
          "additionalProperties": {}
        }
      ],
      "description": "The answer JSON, as an object or as its text."
    }
  },
  "required": [
    "jobId",
    "answer"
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
    "accepted": {
      "type": "boolean"
    },
    "jobId": {
      "type": "string"
    }
  },
  "required": [
    "accepted",
    "jobId"
  ]
}
```

</details>

