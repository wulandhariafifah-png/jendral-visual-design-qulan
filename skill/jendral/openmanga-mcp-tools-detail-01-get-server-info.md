# OpenManga MCP tools — detail 01: get_server_info, get_answer_schema, describe_api, get_approval_request, list_projects, get_project, list_channel_profiles, create_project

Verbatim sections from the generated upstream MCP catalogue; each gives description, scopes, sensitivity, idempotency, annotations, approval keys and wrapped endpoints where present, and input/output schemas.

### get_server_info

OpenManga version and build, MCP protocol versions, answer schema names, limits, this connection's granted scopes/projects/approval mode, and the user's saved AI provider keys (ids and kinds only, never secrets) to use in `ai` arguments. Call this first in a session. Read-only.

- **Scopes:** none (any authenticated connection)
- **Sensitivity:** read
- **Idempotent:** yes
- **Annotations:** readOnly=true, destructive=false, idempotent=true, openWorld=false

- **Wraps:** `GET /api/meta`, `GET /api/ai/options`

<details><summary>Input schema</summary>

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {}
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

### get_answer_schema

The live JSON Schema of one answer format a manual (paste-mode) job can ask for, with every field explained, a commented TypeScript interface and a complete valid example. Always from this server's running version. Read-only. get_manual_prompt already includes the format for the exact question being asked; use this to prepare in advance.

- **Scopes:** none (any authenticated connection)
- **Sensitivity:** read
- **Idempotent:** yes
- **Annotations:** readOnly=true, destructive=false, idempotent=true, openWorld=false

<details><summary>Input schema</summary>

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "name": {
      "type": "string",
      "enum": [
        "StoryAnalysis",
        "StoryRewrite",
        "AdScript",
        "ChapterOutline",
        "ScenePages",
        "PanelPromptDraft",
        "NarrationDraft",
        "NarrationLintReport",
        "NarrationFix",
        "StoryCoverageMap",
        "NarrationRetime",
        "SocialCopy",
        "ImageDescription",
        "PanelCheck",
        "YoutubePackage",
        "ProjectConcept",
        "ProjectPremise",
        "StoryOutline",
        "BibleExtraction",
        "TimelineExtraction",
        "LetteringTranslation",
        "VideoEditPlan",
        "ContinuityReport",
        "AgentPlan",
        "AgentStep"
      ]
    }
  },
  "required": [
    "name"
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
    "name": {
      "type": "string"
    },
    "askedBy": {
      "type": "string"
    },
    "jsonSchema": {
      "type": "object",
      "propertyNames": {
        "type": "string"
      },
      "additionalProperties": {}
    },
    "interface": {
      "type": "string"
    },
    "example": {}
  },
  "required": [
    "name",
    "askedBy",
    "jsonSchema",
    "interface",
    "example"
  ],
  "additionalProperties": {}
}
```

</details>

### describe_api

Search OpenManga's REST API description (from the live OpenAPI registry) to understand what an operation does and what it accepts. Returns at most 20 matching operations, with schemas only when `includeSchemas` is true. Informational: MCP tools are how you act; there is no generic REST call tool. Read-only.

- **Scopes:** none (any authenticated connection)
- **Sensitivity:** read
- **Idempotent:** yes
- **Annotations:** readOnly=true, destructive=false, idempotent=true, openWorld=false

- **Wraps:** `GET /api/docs/openapi.json`

<details><summary>Input schema</summary>

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "tag": {
      "description": "e.g. projects, stories, chapters, panels, generations, narration",
      "type": "string",
      "maxLength": 40
    },
    "path": {
      "description": "Substring of the path, e.g. /chapters/",
      "type": "string",
      "maxLength": 200
    },
    "method": {
      "type": "string",
      "enum": [
        "GET",
        "POST",
        "PATCH",
        "PUT",
        "DELETE"
      ]
    },
    "query": {
      "description": "Words to find in the summary",
      "type": "string",
      "maxLength": 100
    },
    "includeSchemas": {
      "default": false,
      "type": "boolean"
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
  "properties": {
    "operations": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {},
        "additionalProperties": {}
      }
    },
    "total": {
      "type": "number"
    },
    "tags": {
      "type": "array",
      "items": {
        "type": "string"
      }
    }
  },
  "required": [
    "operations",
    "total",
    "tags"
  ]
}
```

</details>

### get_approval_request

Check an approval request this connection created (the approvalRequestId from a pending_approval result). Returns pending, executed (with the original tool's saved result — continue from it, do not call the original tool again), denied, expired, stale or failed. Poll only after a reasonable delay or when the user says they decided; never in a tight loop. Read-only.

- **Scopes:** none (any authenticated connection)
- **Sensitivity:** read
- **Idempotent:** yes
- **Annotations:** readOnly=true, destructive=false, idempotent=true, openWorld=false

<details><summary>Input schema</summary>

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "approvalRequestId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    }
  },
  "required": [
    "approvalRequestId"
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

### list_projects

List the user's projects this connection may see, newest activity first, with chapter/panel/generation counts and spend. Paginated (default 25, max 100). Use get_project for detail. Read-only.

- **Scopes:** `projects:read`
- **Sensitivity:** read
- **Idempotent:** yes
- **Annotations:** readOnly=true, destructive=false, idempotent=true, openWorld=false

- **Wraps:** `GET /api/projects`

<details><summary>Input schema</summary>

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "status": {
      "default": "active",
      "type": "string",
      "enum": [
        "active",
        "archived",
        "trash",
        "all"
      ]
    },
    "limit": {
      "default": 25,
      "description": "Page size (max 100).",
      "type": "integer",
      "minimum": 1,
      "maximum": 100
    },
    "offset": {
      "default": 0,
      "description": "Items to skip.",
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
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
  "properties": {
    "items": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string"
          },
          "title": {
            "type": "string"
          },
          "projectType": {
            "type": "string"
          },
          "status": {
            "type": "string"
          }
        },
        "required": [
          "id",
          "title",
          "projectType",
          "status"
        ],
        "additionalProperties": {}
      }
    },
    "total": {
      "type": "number"
    },
    "offset": {
      "type": "number"
    },
    "limit": {
      "type": "number"
    },
    "nextOffset": {
      "type": [
        "number",
        "null"
      ]
    }
  },
  "required": [
    "items",
    "total",
    "offset",
    "limit",
    "nextOffset"
  ]
}
```

</details>

### get_project

One project's overview: settings (format, language, budget, narration, lettering), counts (chapters, pages, panels, panels with art, cast, active jobs, spend) and current style. Read-only. Next: get_story, list_chapters, list_library.

- **Scopes:** `projects:read`
- **Sensitivity:** read
- **Idempotent:** yes
- **Annotations:** readOnly=true, destructive=false, idempotent=true, openWorld=false

- **Wraps:** `GET /api/projects/:projectId`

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

### list_channel_profiles

The user's channel profiles: publication identities (default preset, target runtime, narrator voice and speed, image quality, reference and batch policy, branding, thumbnail style, YouTube title rules, description template and tags, video output). Pass a profile's id as create_project's profileId. Read-only.

- **Scopes:** `projects:read`
- **Sensitivity:** read
- **Idempotent:** yes
- **Annotations:** readOnly=true, destructive=false, idempotent=true, openWorld=false

- **Wraps:** `GET /api/channel-profiles`

<details><summary>Input schema</summary>

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {}
}
```

</details>

<details><summary>Output (<code>data</code>) schema</summary>

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "profiles": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {},
        "additionalProperties": {}
      }
    }
  },
  "required": [
    "profiles"
  ]
}
```

</details>

### create_project

Create a new project (optionally with its first story revision in `story`). Needs the connection's permission to create projects; a connection limited to selected projects is granted the new one automatically. `format`: comic pages, vertical strip, or film (16:9 shots; `filmFrame` 9:16 plans and draws every shot vertical for Shorts and renders vertical without cropping). `profileId` (from list_channel_profiles) starts it from one of the user's channel profiles: its preset, voice, quality, branding and logo, thumbnail style, YouTube rules and video output are copied in; values given here still win for type, format and style. New projects start with a $5 budget cap. Not asynchronous. Next: save_story_revision / run_story_analysis.

- **Scopes:** `projects:create`
- **Sensitivity:** write (the most sensitive action; each call is classified by what it does)
- **Idempotent:** no — accepts `idempotencyKey`
- **Annotations:** readOnly=false, destructive=false, idempotent=false, openWorld=false
- **Approval action keys:** `project.create`
- **Wraps:** `POST /api/projects`

<details><summary>Input schema</summary>

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "title": {
      "type": "string",
      "minLength": 1,
      "maxLength": 200
    },
    "description": {
      "default": "",
      "type": "string",
      "maxLength": 5000
    },
    "projectType": {
      "type": "string",
      "enum": [
        "manga",
        "manhwa",
        "webtoon",
        "comic",
        "illustrated_story"
      ]
    },
    "language": {
      "type": "string",
      "minLength": 2,
      "maxLength": 16
    },
    "readingDirection": {
      "type": "string",
      "enum": [
        "ltr",
        "rtl",
        "vertical"
      ]
    },
    "colorMode": {
      "type": "string",
      "enum": [
        "full_color",
        "grayscale",
        "bw_manga"
      ]
    },
    "stylePresetKey": {
      "type": "string",
      "maxLength": 64
    },
    "customStyle": {
      "type": "string",
      "maxLength": 4000
    },
    "format": {
      "type": "string",
      "enum": [
        "comic",
        "film",
        "vertical"
      ]
    },
    "filmFrame": {
      "type": "string",
      "enum": [
        "16:9",
        "9:16"
      ]
    },
    "preset": {
      "type": "string",
      "maxLength": 80
    },
    "profileId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "story": {
      "type": "object",
      "properties": {
        "content": {
          "type": "string",
          "minLength": 1,
          "maxLength": 500000
        },
        "inputKind": {
          "default": "story",
          "type": "string",
          "enum": [
            "story",
            "chapter",
            "outline",
            "screenplay",
            "idea"
          ]
        },
        "title": {
          "default": "",
          "type": "string",
          "maxLength": 200
        }
      },
      "required": [
        "content"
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
    "title"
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

