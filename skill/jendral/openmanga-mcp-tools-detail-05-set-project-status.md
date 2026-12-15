# OpenManga MCP tools — detail 05: set_project_status, delete_project, duplicate_project, search_project, get_project_checks, get_project_usage, get_youtube_stats, project_storage, prompt_lab

Verbatim sections from the generated upstream MCP catalogue; each gives description, scopes, sensitivity, idempotency, annotations, approval keys and wrapped endpoints where present, and input/output schemas.

### set_project_status

archive / unarchive a project, move it to trash, or restore it from trash. Trash removes it from normal use (delete class: may need approval). Permanent deletion is delete_project.

- **Scopes:** `projects:write`
- **Sensitivity:** delete (the most sensitive action; each call is classified by what it does)
- **Idempotent:** yes
- **Annotations:** readOnly=false, destructive=true, idempotent=true, openWorld=false
- **Approval action keys:** `project.archive`, `project.unarchive`, `project.trash`, `project.restore`
- **Wraps:** `POST /api/projects/:projectId/status`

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
    "action": {
      "type": "string",
      "enum": [
        "archive",
        "unarchive",
        "trash",
        "restore"
      ]
    }
  },
  "required": [
    "projectId",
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
  "properties": {
    "project": {
      "type": "object",
      "properties": {},
      "additionalProperties": {}
    }
  },
  "required": [
    "project"
  ]
}
```

</details>

### delete_project

PERMANENTLY delete a project that is already in trash, with all its files. Cannot be undone. Always a delete-class action (may need the user's approval).

- **Scopes:** `projects:write`
- **Sensitivity:** delete (the most sensitive action; each call is classified by what it does)
- **Idempotent:** no
- **Annotations:** readOnly=false, destructive=true, idempotent=false, openWorld=false
- **Approval action keys:** `project.delete`
- **Wraps:** `DELETE /api/projects/:projectId`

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
    "ok": {
      "type": "boolean"
    }
  },
  "required": [
    "ok"
  ]
}
```

</details>

### duplicate_project

Deep-copy a project (story, cast, chapters, pages, panels, artwork references) into a new project. Needs permission to create projects; sensitive (may need approval). The copy is granted to this connection.

- **Scopes:** `projects:read`, `projects:create`
- **Sensitivity:** sensitive-write (the most sensitive action; each call is classified by what it does)
- **Idempotent:** no — accepts `idempotencyKey`
- **Annotations:** readOnly=false, destructive=true, idempotent=false, openWorld=false
- **Approval action keys:** `project.duplicate`
- **Wraps:** `POST /api/projects/:projectId/duplicate`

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
    "project": {
      "type": "object",
      "properties": {},
      "additionalProperties": {}
    }
  },
  "required": [
    "project"
  ]
}
```

</details>

### search_project

Search one project's characters, places, props, chapters, scenes and panels by text. Read-only.

- **Scopes:** `projects:read`
- **Sensitivity:** read
- **Idempotent:** yes
- **Annotations:** readOnly=true, destructive=false, idempotent=true, openWorld=false

- **Wraps:** `GET /api/projects/:projectId/search`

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
    "q": {
      "type": "string",
      "minLength": 1,
      "maxLength": 100
    }
  },
  "required": [
    "projectId",
    "q"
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

### get_project_checks

check=readiness: what an export would lack (missing artwork, narration coverage and audio, draft or superseded versions) and whether the user has a usable provider key. check=preflight: a dry run before image generation (risky vocabulary, stale or missing references, lighting issues). check=shot_variety: per chapter, runs of panels in reading order that repeat a shot (the same size 4+ times in a row, or the same size and angle 3+ times), to vary with update_panel shotType / cameraAngle before drawing. Optionally limited to a chapter (or a page for preflight). Read-only; run before bulk generation or export.

- **Scopes:** `projects:read`
- **Sensitivity:** read
- **Idempotent:** yes
- **Annotations:** readOnly=true, destructive=false, idempotent=true, openWorld=false

- **Wraps:** `GET /api/projects/:projectId/readiness`, `GET /api/projects/:projectId/preflight`, `GET /api/projects/:projectId/shot-variety`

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
    "check": {
      "type": "string",
      "enum": [
        "readiness",
        "preflight",
        "shot_variety"
      ]
    },
    "chapterId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "pageId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "language": {
      "type": "string",
      "maxLength": 16
    }
  },
  "required": [
    "projectId",
    "check"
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

### get_project_usage

A project's AI usage and estimated cost breakdown (by kind, provider and model) and its budget. Read-only.

- **Scopes:** `usage:read`
- **Sensitivity:** read
- **Idempotent:** yes
- **Annotations:** readOnly=true, destructive=false, idempotent=true, openWorld=false

- **Wraps:** `GET /api/projects/:projectId/usage`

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
  "properties": {},
  "additionalProperties": {}
}
```

</details>

### get_youtube_stats

How the project's published videos do on YouTube. Without linkId: every linked video (film or short, its channel, the export or Short it came from) with current views, likes and comments, total thumbnail impressions on connected channels, its first-48-hours curve (views at each hour since publishing, null where nothing was measured), and totals across videos, film against Shorts and per channel. With linkId (an id from that list): the video's daily history (`source` analytics for a connected channel: views, watch minutes, average view duration and percentage, subscribers gained and lost, likes, comments, shares, plus traffic source, country, device and content-type splits, and `tail` the views since the last Analytics day; `source` snapshots otherwise), and daily impressions and click-through rate from the reach reports. Linking videos and connecting channels happen in the app. Read-only.

- **Scopes:** `stats:read`
- **Sensitivity:** read
- **Idempotent:** yes
- **Annotations:** readOnly=true, destructive=false, idempotent=true, openWorld=false

- **Wraps:** `GET /api/projects/:projectId/youtube`, `GET /api/projects/:projectId/youtube/links/:linkId/history`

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
    "linkId": {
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
  "properties": {},
  "additionalProperties": {}
}
```

</details>

### project_storage

A project's own storage policy and cap. get: the policy, the bytes stored (and whether over the cap), what may be deleted by kind (render_cache, export, panel_version, audio_take, trash, prompt_reference) and a dry run of what the policy would delete now. set (owner): { enabled, maxAgeDays, kindAges (a kind's own age in days, null for no age limit), capGb } — applied at each hourly maintenance pass; while the project is over its cap, AI work and exports are refused (storage_cap_exceeded). apply (owner): delete what the dry run lists now — delete class, may need approval. Artwork a panel shows, approved art, references, uploads and narration in use are never deleted.

- **Scopes:** `projects:read` — per action, see description
- **Sensitivity:** delete (the most sensitive action; each call is classified by what it does)
- **Idempotent:** no
- **Annotations:** readOnly=false, destructive=true, idempotent=false, openWorld=false
- **Approval action keys:** `project.storage_policy`, `project.storage_apply`
- **Wraps:** `GET /api/projects/:projectId/storage`, `PUT /api/projects/:projectId/storage`, `POST /api/projects/:projectId/storage/apply`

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
        "set",
        "apply"
      ]
    },
    "projectId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "policy": {
      "type": "object",
      "properties": {
        "enabled": {
          "default": false,
          "type": "boolean"
        },
        "maxAgeDays": {
          "default": null,
          "anyOf": [
            {
              "type": "integer",
              "minimum": 1,
              "maximum": 3650
            },
            {
              "type": "null"
            }
          ]
        },
        "kindAges": {
          "type": "object",
          "propertyNames": {
            "type": "string",
            "enum": [
              "render_cache",
              "export",
              "panel_version",
              "audio_take",
              "trash",
              "prompt_reference"
            ]
          },
          "additionalProperties": {
            "anyOf": [
              {
                "type": "integer",
                "minimum": 1,
                "maximum": 3650
              },
              {
                "type": "null"
              }
            ]
          }
        },
        "capGb": {
          "default": null,
          "anyOf": [
            {
              "type": "number",
              "exclusiveMinimum": 0,
              "maximum": 100000
            },
            {
              "type": "null"
            }
          ]
        }
      }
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

### prompt_lab

A project's own rules for its built-in prompts (chapter planning, panel prompts, narration; extra rules appended to panel image prompts). list: the prompts for this project's format, each with its built-in rules, the active version and all versions. preview: the compiled prompt with rules (unsaved, a version, or the active one) and its diff from the built-in; panel images need panelIds (up to 3). save: rules (and a note) as the next version, made active. activate: a version, or 0 for the built-in. The template header, the data rule and the answer format can never be changed.

- **Scopes:** `projects:read` — per action, see description
- **Sensitivity:** sensitive-write (the most sensitive action; each call is classified by what it does)
- **Idempotent:** no
- **Annotations:** readOnly=false, destructive=true, idempotent=false, openWorld=false
- **Approval action keys:** `prompt.override`
- **Wraps:** `GET /api/projects/:projectId/prompt-lab`, `POST /api/projects/:projectId/prompt-lab/:name`, `POST /api/projects/:projectId/prompt-lab/:name/activate`, `POST /api/projects/:projectId/prompt-lab/:name/preview`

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
        "preview",
        "save",
        "activate"
      ]
    },
    "projectId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "template": {
      "description": "For preview, save and activate: a name from list.",
      "type": "string",
      "maxLength": 40
    },
    "rules": {
      "type": "string",
      "maxLength": 30000
    },
    "note": {
      "type": "string",
      "maxLength": 200
    },
    "version": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
    },
    "panelIds": {
      "maxItems": 3,
      "type": "array",
      "items": {
        "type": "string",
        "format": "uuid",
        "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
      }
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

