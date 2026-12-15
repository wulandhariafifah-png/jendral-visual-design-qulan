# OpenManga MCP tools — detail 16: manage_lettering, get_panel

Verbatim sections from the generated upstream MCP catalogue; each gives description, scopes, sensitivity, idempotency, annotations, approval keys and wrapped endpoints where present, and input/output schemas.

### manage_lettering

App lettering: text drawn by OpenManga over the artwork (no image calls, nothing spent). letter_from_plan: place the dialogue and SFX the chapter plan kept for each panel of the page. add_dialogue / update_dialogue: a speech bubble (auto-placed without geometry). add_sfx: a vector sound effect. apply_defaults: apply the project's lettering style/fit to a page, chapter or project. clear: remove bubbles, SFX and on-page captions from a page, chapter or project (narration lines and audio are kept). Chapter- or project-wide changes over many panels are sensitive.

- **Scopes:** `panels:write`
- **Sensitivity:** sensitive-write (the most sensitive action; each call is classified by what it does)
- **Idempotent:** no
- **Annotations:** readOnly=false, destructive=true, idempotent=false, openWorld=false
- **Approval action keys:** `lettering.from_plan`, `lettering.edit`, `lettering.apply_defaults`, `lettering.clear`
- **Wraps:** `POST /api/pages/:id/letter-from-plan`, `POST /api/pages/:id/dialogue`, `PATCH /api/dialogue/:id`, `POST /api/pages/:id/sfx`, `POST /api/pages/:id/lettering/apply-defaults`, `POST /api/pages/:id/lettering/clear`

<details><summary>Input schema</summary>

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "action": {
      "type": "string",
      "enum": [
        "letter_from_plan",
        "add_dialogue",
        "update_dialogue",
        "add_sfx",
        "apply_defaults",
        "clear"
      ]
    },
    "pageId": {
      "description": "Every action except update_dialogue.",
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "dialogueId": {
      "description": "For update_dialogue.",
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "dialogue": {
      "type": "object",
      "properties": {
        "panelId": {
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
        },
        "characterId": {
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
        },
        "text": {
          "type": "string",
          "minLength": 1,
          "maxLength": 2000
        },
        "bubble": {
          "type": "object",
          "properties": {
            "type": {
              "default": "normal",
              "type": "string",
              "enum": [
                "normal",
                "thought",
                "shout",
                "whisper",
                "narration",
                "system"
              ]
            },
            "font": {
              "default": "Comic Neue",
              "type": "string"
            },
            "fontSize": {
              "default": 28,
              "type": "number",
              "minimum": 4,
              "maximum": 200
            },
            "lineHeight": {
              "default": 1.2,
              "type": "number",
              "minimum": 0.8,
              "maximum": 3
            },
            "align": {
              "default": "center",
              "type": "string",
              "enum": [
                "left",
                "center",
                "right"
              ]
            },
            "padding": {
              "default": 18,
              "type": "number",
              "minimum": 0,
              "maximum": 200
            },
            "background": {
              "default": "#ffffff",
              "type": "string"
            },
            "textColor": {
              "default": "#111111",
              "type": "string"
            },
            "borderColor": {
              "default": "#111111",
              "type": "string"
            },
            "borderWidth": {
              "default": 3,
              "type": "number",
              "minimum": 0,
              "maximum": 20
            },
            "tail": {
              "default": true,
              "type": "boolean"
            },
            "tailTarget": {
              "type": "object",
              "properties": {
                "x": {
                  "type": "number",
                  "minimum": 0,
                  "maximum": 1
                },
                "y": {
                  "type": "number",
                  "minimum": 0,
                  "maximum": 1
                }
              },
              "required": [
                "x",
                "y"
              ]
            },
            "rotation": {
              "default": 0,
              "type": "number",
              "minimum": -180,
              "maximum": 180
            },
            "x": {
              "type": "number",
              "minimum": 0,
              "maximum": 1
            },
            "y": {
              "type": "number",
              "minimum": 0,
              "maximum": 1
            },
            "width": {
              "type": "number",
              "exclusiveMinimum": 0,
              "maximum": 1
            },
            "height": {
              "type": "number",
              "exclusiveMinimum": 0,
              "maximum": 1
            },
            "zIndex": {
              "default": 10,
              "type": "integer",
              "minimum": -9007199254740991,
              "maximum": 9007199254740991
            }
          },
          "required": [
            "x",
            "y",
            "width",
            "height"
          ]
        },
        "type": {
          "default": "normal",
          "type": "string",
          "enum": [
            "normal",
            "thought",
            "shout",
            "whisper",
            "narration",
            "system"
          ]
        }
      },
      "required": [
        "text"
      ]
    },
    "dialogueUpdate": {
      "type": "object",
      "properties": {
        "text": {
          "type": "string",
          "maxLength": 2000
        },
        "bubble": {
          "type": "object",
          "properties": {
            "type": {
              "default": "normal",
              "type": "string",
              "enum": [
                "normal",
                "thought",
                "shout",
                "whisper",
                "narration",
                "system"
              ]
            },
            "font": {
              "default": "Comic Neue",
              "type": "string"
            },
            "fontSize": {
              "default": 28,
              "type": "number",
              "minimum": 4,
              "maximum": 200
            },
            "lineHeight": {
              "default": 1.2,
              "type": "number",
              "minimum": 0.8,
              "maximum": 3
            },
            "align": {
              "default": "center",
              "type": "string",
              "enum": [
                "left",
                "center",
                "right"
              ]
            },
            "padding": {
              "default": 18,
              "type": "number",
              "minimum": 0,
              "maximum": 200
            },
            "background": {
              "default": "#ffffff",
              "type": "string"
            },
            "textColor": {
              "default": "#111111",
              "type": "string"
            },
            "borderColor": {
              "default": "#111111",
              "type": "string"
            },
            "borderWidth": {
              "default": 3,
              "type": "number",
              "minimum": 0,
              "maximum": 20
            },
            "tail": {
              "default": true,
              "type": "boolean"
            },
            "tailTarget": {
              "type": "object",
              "properties": {
                "x": {
                  "type": "number",
                  "minimum": 0,
                  "maximum": 1
                },
                "y": {
                  "type": "number",
                  "minimum": 0,
                  "maximum": 1
                }
              },
              "required": [
                "x",
                "y"
              ]
            },
            "rotation": {
              "default": 0,
              "type": "number",
              "minimum": -180,
              "maximum": 180
            },
            "x": {
              "type": "number",
              "minimum": 0,
              "maximum": 1
            },
            "y": {
              "type": "number",
              "minimum": 0,
              "maximum": 1
            },
            "width": {
              "type": "number",
              "exclusiveMinimum": 0,
              "maximum": 1
            },
            "height": {
              "type": "number",
              "exclusiveMinimum": 0,
              "maximum": 1
            },
            "zIndex": {
              "default": 10,
              "type": "integer",
              "minimum": -9007199254740991,
              "maximum": 9007199254740991
            }
          },
          "required": [
            "x",
            "y",
            "width",
            "height"
          ]
        },
        "characterId": {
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
        "panelId": {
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
        "order": {
          "type": "integer",
          "minimum": -9007199254740991,
          "maximum": 9007199254740991
        }
      }
    },
    "sfx": {
      "type": "object",
      "properties": {
        "panelId": {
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
        },
        "text": {
          "type": "string",
          "minLength": 1,
          "maxLength": 100
        },
        "style": {
          "type": "object",
          "properties": {
            "font": {
              "type": "string"
            },
            "fontSize": {
              "type": "number",
              "minimum": 8,
              "maximum": 400
            },
            "fill": {
              "type": "string"
            },
            "stroke": {
              "type": "string"
            },
            "strokeWidth": {
              "type": "number",
              "minimum": 0,
              "maximum": 30
            },
            "rotation": {
              "type": "number",
              "minimum": -180,
              "maximum": 180
            },
            "scale": {
              "type": "number",
              "minimum": 0.1,
              "maximum": 10
            },
            "opacity": {
              "type": "number",
              "minimum": 0,
              "maximum": 1
            },
            "x": {
              "type": "number",
              "minimum": 0,
              "maximum": 1
            },
            "y": {
              "type": "number",
              "minimum": 0,
              "maximum": 1
            },
            "zIndex": {
              "type": "integer",
              "minimum": -9007199254740991,
              "maximum": 9007199254740991
            }
          }
        }
      },
      "required": [
        "text"
      ]
    },
    "applyDefaults": {
      "type": "object",
      "properties": {
        "scope": {
          "default": "page",
          "type": "string",
          "enum": [
            "page",
            "chapter",
            "project"
          ]
        },
        "types": {
          "minItems": 1,
          "type": "array",
          "items": {
            "type": "string",
            "enum": [
              "normal",
              "thought",
              "shout",
              "whisper",
              "narration",
              "system",
              "sfx"
            ]
          }
        },
        "restyle": {
          "default": true,
          "type": "boolean"
        },
        "fit": {
          "default": true,
          "type": "boolean"
        }
      }
    },
    "scope": {
      "default": "page",
      "description": "For clear.",
      "type": "string",
      "enum": [
        "page",
        "chapter",
        "project"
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

### get_panel

One panel: fields (shot, camera, story beat, cast/location/prop versions, prompt override, approval), its current PanelSpec (full history with includeSpecHistory), artwork versions, recent jobs and the cast's names. Read-only.

- **Scopes:** `panels:read`
- **Sensitivity:** read
- **Idempotent:** yes
- **Annotations:** readOnly=true, destructive=false, idempotent=true, openWorld=false

- **Wraps:** `GET /api/panels/:id`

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
    "includeSpecHistory": {
      "default": false,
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

