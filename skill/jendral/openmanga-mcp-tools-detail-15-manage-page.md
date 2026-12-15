# OpenManga MCP tools — detail 15: manage_page (part 2 of 2)

Continuation of the `manage_page (part 2 of 2)` section from `openmanga-mcp-tools-detail-14-manage-page.md` (mid-schema); read that part first for the description and metadata.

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
              "text": {
                "type": "string",
                "maxLength": 2000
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
              }
            },
            "required": [
              "id"
            ]
          }
        },
        "sfx": {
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
              "style": {
                "type": "object",
                "properties": {
                  "font": {
                    "default": "DejaVu Sans",
                    "type": "string"
                  },
                  "fontSize": {
                    "default": 72,
                    "type": "number",
                    "minimum": 8,
                    "maximum": 400
                  },
                  "fill": {
                    "default": "#ffdd00",
                    "type": "string"
                  },
                  "stroke": {
                    "default": "#111111",
                    "type": "string"
                  },
                  "strokeWidth": {
                    "default": 6,
                    "type": "number",
                    "minimum": 0,
                    "maximum": 30
                  },
                  "rotation": {
                    "default": -8,
                    "type": "number",
                    "minimum": -180,
                    "maximum": 180
                  },
                  "scale": {
                    "default": 1,
                    "type": "number",
                    "minimum": 0.1,
                    "maximum": 10
                  },
                  "opacity": {
                    "default": 1,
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
                    "default": 20,
                    "type": "integer",
                    "minimum": -9007199254740991,
                    "maximum": 9007199254740991
                  }
                },
                "required": [
                  "x",
                  "y"
                ]
              },
              "text": {
                "type": "string",
                "maxLength": 100
              }
            },
            "required": [
              "id"
            ]
          }
        },
        "narration": {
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
              "box": {
                "anyOf": [
                  {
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
                  {
                    "type": "null"
                  }
                ]
              },
              "text": {
                "type": "string",
                "maxLength": 5000
              }
            },
            "required": [
              "id"
            ]
          }
        }
      }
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

