# OpenManga MCP tools — detail 14: manage_page (part 1 of 2)

Verbatim sections from the generated upstream MCP catalogue; each gives description, scopes, sensitivity, idempotency, annotations, approval keys and wrapped endpoints where present, and input/output schemas.

### manage_page

create: add a page to a chapter with a layout template. update: edit the page plan (purpose, pacing, emphasis, hook, size, status, scene, order). set_layout: swap the layout (keeps panels, adds empty ones if needed): a built-in template key, or custom:<id> for a saved layout (manage_layouts list). add_panel: add a panel (or duplicate one). reorder_panels: set the reading order. update_document: move/resize/reorder panels and commit bubble/SFX/caption geometry in one atomic write (replaces those values; sensitive). delete: remove the page (delete class).

- **Scopes:** `chapters:write`, `panels:write` — per action, see description
- **Sensitivity:** delete (the most sensitive action; each call is classified by what it does)
- **Idempotent:** no
- **Annotations:** readOnly=false, destructive=true, idempotent=false, openWorld=false
- **Approval action keys:** `page.create`, `page.update`, `page.layout`, `panel.create`, `page.reorder`, `page.document`, `page.delete`
- **Wraps:** `POST /api/chapters/:id/pages`, `PATCH /api/pages/:id`, `POST /api/pages/:id/layout`, `POST /api/pages/:id/panels`, `POST /api/pages/:id/reorder-panels`, `PATCH /api/pages/:id/document`, `DELETE /api/pages/:id`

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
        "update",
        "set_layout",
        "add_panel",
        "reorder_panels",
        "update_document",
        "delete"
      ]
    },
    "chapterId": {
      "description": "For create.",
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "pageId": {
      "description": "For every other action.",
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "create": {
      "type": "object",
      "properties": {
        "layoutTemplate": {
          "default": "four-grid",
          "type": "string",
          "maxLength": 64
        },
        "sceneId": {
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
        "afterPageId": {
          "type": "string",
          "format": "uuid",
          "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
        }
      }
    },
    "update": {
      "type": "object",
      "properties": {
        "purpose": {
          "type": "string",
          "maxLength": 2000
        },
        "pacing": {
          "type": "string",
          "maxLength": 500
        },
        "visualEmphasis": {
          "type": "string",
          "maxLength": 2000
        },
        "pageTurnHook": {
          "type": "string",
          "maxLength": 2000
        },
        "width": {
          "type": "integer",
          "minimum": 256,
          "maximum": 8000
        },
        "height": {
          "type": "integer",
          "minimum": 256,
          "maximum": 20000
        },
        "readingDirection": {
          "anyOf": [
            {
              "type": "string",
              "enum": [
                "ltr",
                "rtl",
                "vertical"
              ]
            },
            {
              "type": "null"
            }
          ]
        },
        "status": {
          "type": "string",
          "enum": [
            "draft",
            "approved",
            "locked",
            "superseded"
          ]
        },
        "sceneId": {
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
          "minimum": 1,
          "maximum": 9007199254740991
        },
        "edge": {
          "anyOf": [
            {
              "type": "object",
              "properties": {
                "style": {
                  "default": "straight",
                  "type": "string",
                  "enum": [
                    "straight",
                    "wavy",
                    "torn",
                    "rough",
                    "brush",
                    "burnt"
                  ]
                },
                "size": {
                  "default": 0.5,
                  "type": "number",
                  "minimum": 0,
                  "maximum": 1
                }
              }
            },
            {
              "type": "null"
            }
          ]
        }
      }
    },
    "layoutTemplate": {
      "type": "string",
      "maxLength": 64
    },
    "addPanel": {
      "type": "object",
      "properties": {
        "frame": {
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
            "points": {
              "minItems": 3,
              "maxItems": 24,
              "type": "array",
              "items": {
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
              }
            },
            "edge": {
              "type": "object",
              "properties": {
                "style": {
                  "default": "straight",
                  "type": "string",
                  "enum": [
                    "straight",
                    "wavy",
                    "torn",
                    "rough",
                    "brush",
                    "burnt"
                  ]
                },
                "size": {
                  "default": 0.5,
                  "type": "number",
                  "minimum": 0,
                  "maximum": 1
                }
              }
            }
          },
          "required": [
            "x",
            "y",
            "width",
            "height"
          ]
        },
        "duplicateOf": {
          "type": "string",
          "format": "uuid",
          "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
        }
      }
    },
    "panelIds": {
      "description": "For reorder_panels: every panel id, in reading order.",
      "minItems": 1,
      "maxItems": 50,
      "type": "array",
      "items": {
        "type": "string",
        "format": "uuid",
        "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
      }
    },
    "document": {
      "type": "object",
      "properties": {
        "panels": {
          "default": [],
          "maxItems": 50,
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "id": {
                "type": "string",
                "format": "uuid",
                "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
              },
              "frame": {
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
                  "points": {
                    "minItems": 3,
                    "maxItems": 24,
                    "type": "array",
                    "items": {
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
                    }
                  },
                  "edge": {
                    "type": "object",
                    "properties": {
                      "style": {
                        "default": "straight",
                        "type": "string",
                        "enum": [
                          "straight",
                          "wavy",
                          "torn",
                          "rough",
                          "brush",
                          "burnt"
                        ]
                      },
                      "size": {
                        "default": 0.5,
                        "type": "number",
                        "minimum": 0,
                        "maximum": 1
                      }
                    }
                  }
                },
                "required": [
                  "x",
                  "y",
                  "width",
                  "height"
                ]
              },
              "imageTransform": {
                "type": "object",
                "properties": {
                  "focalX": {
                    "default": 0.5,
                    "type": "number",
                    "minimum": 0,
                    "maximum": 1
                  },
                  "focalY": {
                    "default": 0.5,
                    "type": "number",
                    "minimum": 0,
                    "maximum": 1
                  },
                  "scale": {
                    "default": 1,
                    "type": "number",
                    "minimum": 1,
                    "maximum": 8
                  }
                }
              },
              "order": {
                "type": "integer",
                "minimum": 1,
                "maximum": 9007199254740991
              }
            },
            "required": [
              "id"
            ]
          }
        },
        "dialogue": {
          "default": [],
          "maxItems": 200,
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "id": {
                "type": "string",
                "format": "uuid",
                "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
              },
              "bubble": {
                "type": "object",
                "properties": {
                  "type": {
