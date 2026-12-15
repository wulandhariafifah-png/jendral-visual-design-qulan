# OpenManga MCP tools — detail 03: update_project (part 2 of 3)

Continuation of the `update_project (part 2 of 3)` section from `openmanga-mcp-tools-detail-02-update-project.md` (mid-schema); read that part first for the description and metadata.

                      "maximum": 20
                    }
                  }
                },
                "shout": {
                  "type": "object",
                  "properties": {
                    "font": {
                      "type": "string",
                      "minLength": 1,
                      "maxLength": 64
                    },
                    "fontSize": {
                      "type": "number",
                      "minimum": 4,
                      "maximum": 200
                    },
                    "lineHeight": {
                      "type": "number",
                      "minimum": 0.8,
                      "maximum": 3
                    },
                    "align": {
                      "type": "string",
                      "enum": [
                        "left",
                        "center",
                        "right"
                      ]
                    },
                    "padding": {
                      "type": "number",
                      "minimum": 0,
                      "maximum": 200
                    },
                    "background": {
                      "type": "string",
                      "maxLength": 32
                    },
                    "textColor": {
                      "type": "string",
                      "maxLength": 32
                    },
                    "borderColor": {
                      "type": "string",
                      "maxLength": 32
                    },
                    "borderWidth": {
                      "type": "number",
                      "minimum": 0,
                      "maximum": 20
                    }
                  }
                },
                "whisper": {
                  "type": "object",
                  "properties": {
                    "font": {
                      "type": "string",
                      "minLength": 1,
                      "maxLength": 64
                    },
                    "fontSize": {
                      "type": "number",
                      "minimum": 4,
                      "maximum": 200
                    },
                    "lineHeight": {
                      "type": "number",
                      "minimum": 0.8,
                      "maximum": 3
                    },
                    "align": {
                      "type": "string",
                      "enum": [
                        "left",
                        "center",
                        "right"
                      ]
                    },
                    "padding": {
                      "type": "number",
                      "minimum": 0,
                      "maximum": 200
                    },
                    "background": {
                      "type": "string",
                      "maxLength": 32
                    },
                    "textColor": {
                      "type": "string",
                      "maxLength": 32
                    },
                    "borderColor": {
                      "type": "string",
                      "maxLength": 32
                    },
                    "borderWidth": {
                      "type": "number",
                      "minimum": 0,
                      "maximum": 20
                    }
                  }
                },
                "narration": {
                  "type": "object",
                  "properties": {
                    "font": {
                      "type": "string",
                      "minLength": 1,
                      "maxLength": 64
                    },
                    "fontSize": {
                      "type": "number",
                      "minimum": 4,
                      "maximum": 200
                    },
                    "lineHeight": {
                      "type": "number",
                      "minimum": 0.8,
                      "maximum": 3
                    },
                    "align": {
                      "type": "string",
                      "enum": [
                        "left",
                        "center",
                        "right"
                      ]
                    },
                    "padding": {
                      "type": "number",
                      "minimum": 0,
                      "maximum": 200
                    },
                    "background": {
                      "type": "string",
                      "maxLength": 32
                    },
                    "textColor": {
                      "type": "string",
                      "maxLength": 32
                    },
                    "borderColor": {
                      "type": "string",
                      "maxLength": 32
                    },
                    "borderWidth": {
                      "type": "number",
                      "minimum": 0,
                      "maximum": 20
                    }
                  }
                },
                "system": {
                  "type": "object",
                  "properties": {
                    "font": {
                      "type": "string",
                      "minLength": 1,
                      "maxLength": 64
                    },
                    "fontSize": {
                      "type": "number",
                      "minimum": 4,
                      "maximum": 200
                    },
                    "lineHeight": {
                      "type": "number",
                      "minimum": 0.8,
                      "maximum": 3
                    },
                    "align": {
                      "type": "string",
                      "enum": [
                        "left",
                        "center",
                        "right"
                      ]
                    },
                    "padding": {
                      "type": "number",
                      "minimum": 0,
                      "maximum": 200
                    },
                    "background": {
                      "type": "string",
                      "maxLength": 32
                    },
                    "textColor": {
                      "type": "string",
                      "maxLength": 32
                    },
                    "borderColor": {
                      "type": "string",
                      "maxLength": 32
                    },
                    "borderWidth": {
                      "type": "number",
                      "minimum": 0,
                      "maximum": 20
                    }
                  }
                }
              }
            },
            "sfx": {
              "type": "object",
              "properties": {
                "font": {
                  "type": "string",
                  "minLength": 1,
                  "maxLength": 64
                },
                "fontSize": {
                  "type": "number",
                  "minimum": 8,
                  "maximum": 400
                },
                "fill": {
                  "type": "string",
                  "maxLength": 32
                },
                "stroke": {
                  "type": "string",
                  "maxLength": 32
                },
                "strokeWidth": {
                  "type": "number",
                  "minimum": 0,
                  "maximum": 30
                },
                "opacity": {
                  "type": "number",
                  "minimum": 0,
                  "maximum": 1
                }
              }
            }
          }
        },
        "budgetUsd": {
          "anyOf": [
            {
              "type": "number",
              "minimum": 0,
              "maximum": 1000000
            },
            {
              "type": "null"
            }
          ]
        },
        "contentPolicyFallback": {
          "type": "object",
          "properties": {
            "enabled": {
              "default": false,
              "type": "boolean"
            },
            "credentialId": {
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
            "provider": {
              "default": null,
              "anyOf": [
                {
                  "type": "string",
                  "maxLength": 40
                },
                {
                  "type": "null"
                }
              ]
            },
            "model": {
              "default": "",
              "type": "string",
              "maxLength": 200
            }
          }
        },
        "narrationPauseMs": {
          "type": "integer",
          "minimum": 0,
          "maximum": 5000
        },
        "sceneBreakPauseMs": {
          "type": "integer",
          "minimum": 0,
          "maximum": 10000
        },
        "narrationStyle": {
          "type": "string",
          "maxLength": 500
        },
        "pronunciation": {
          "maxItems": 500,
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "term": {
                "type": "string",
                "minLength": 1,
                "maxLength": 100
              },
              "spoken": {
                "type": "string",
                "minLength": 1,
                "maxLength": 200
              },
              "caseSensitive": {
                "default": false,
                "type": "boolean"
              },
              "wholeWord": {
                "default": true,
                "type": "boolean"
              }
            },
            "required": [
              "term",
              "spoken"
            ]
          }
        },
        "video": {
          "type": "object",
          "properties": {
            "fadeAtSceneBreaks": {
              "default": false,
              "type": "boolean"
            },
            "watermark": {
              "anyOf": [
                {
                  "type": "object",
                  "properties": {
                    "assetId": {
                      "type": "string",
                      "format": "uuid",
                      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
                    },
                    "corner": {
                      "default": "bottom-right",
                      "type": "string",
                      "enum": [
                        "top-left",
                        "top-right",
                        "bottom-left",
                        "bottom-right"
                      ]
                    },
                    "opacity": {
                      "default": 0.8,
                      "type": "number",
                      "minimum": 0.05,
                      "maximum": 1
                    },
                    "size": {
                      "default": 0.12,
                      "type": "number",
                      "minimum": 0.03,
                      "maximum": 0.4
                    }
                  },
                  "required": [
                    "assetId"
                  ]
                },
                {
                  "type": "null"
                }
              ]
            },
            "intro": {
              "anyOf": [
                {
                  "type": "object",
                  "properties": {
                    "title": {
                      "default": "",
                      "type": "string",
                      "maxLength": 120
                    },
                    "subtitle": {
                      "default": "",
                      "type": "string",
                      "maxLength": 200
                    },
                    "durationMs": {
                      "default": 3000,
                      "type": "integer",
                      "minimum": 1000,
                      "maximum": 15000
                    }
                  }
                },
                {
                  "type": "null"
                }
              ]
            },
            "outro": {
              "anyOf": [
                {
                  "type": "object",
                  "properties": {
                    "title": {
                      "default": "",
                      "type": "string",
                      "maxLength": 120
                    },
                    "subtitle": {
                      "default": "",
                      "type": "string",
                      "maxLength": 200
                    },
                    "durationMs": {
                      "default": 3000,
                      "type": "integer",
                      "minimum": 1000,
                      "maximum": 15000
                    }
                  }
                },
                {
                  "type": "null"
                }
              ]
            },
            "hooks": {
              "maxItems": 10,
              "type": "array",
              "items": {
                "type": "object",
                "properties": {
                  "id": {
                    "type": "string",
                    "format": "uuid",
                    "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
                  },
                  "label": {
                    "type": "string",
                    "minLength": 1,
                    "maxLength": 60
                  },
                  "text": {
                    "type": "string",
                    "minLength": 1,
                    "maxLength": 600
                  },
                  "panelIds": {
                    "minItems": 1,
                    "maxItems": 6,
                    "type": "array",
                    "items": {
                      "type": "string",
                      "format": "uuid",
                      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
                    }
                  },
                  "title": {
                    "default": "",
                    "type": "string",
                    "maxLength": 100
                  },
                  "thumbnailHeadline": {
                    "default": "",
