# OpenManga MCP tools — detail 04: update_project (part 3 of 3)

Continuation of the `update_project (part 3 of 3)` section from `openmanga-mcp-tools-detail-03-update-project.md` (mid-schema); read that part first for the description and metadata.

                    "type": "string",
                    "maxLength": 60
                  }
                },
                "required": [
                  "id",
                  "label",
                  "text",
                  "panelIds"
                ]
              }
            },
            "chapterCards": {
              "maxItems": 200,
              "type": "array",
              "items": {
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
                  },
                  "chapterId": {
                    "type": "string",
                    "format": "uuid",
                    "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
                  }
                },
                "required": [
                  "chapterId"
                ]
              }
            },
            "music": {
              "anyOf": [
                {
                  "type": "object",
                  "properties": {
                    "assetId": {
                      "type": "string",
                      "format": "uuid",
                      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
                    },
                    "volume": {
                      "default": 0.25,
                      "type": "number",
                      "minimum": 0,
                      "maximum": 1
                    },
                    "duck": {
                      "default": true,
                      "type": "boolean"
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
            "output": {
              "type": "object",
              "properties": {
                "aspect": {
                  "default": "16:9",
                  "type": "string",
                  "enum": [
                    "16:9",
                    "9:16",
                    "1:1"
                  ]
                },
                "height": {
                  "default": 1080,
                  "anyOf": [
                    {
                      "type": "number",
                      "const": 720
                    },
                    {
                      "type": "number",
                      "const": 1080
                    },
                    {
                      "type": "number",
                      "const": 1440
                    }
                  ]
                }
              }
            }
          }
        },
        "edges": {
          "type": "object",
          "properties": {
            "page": {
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
            "panels": {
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
          }
        },
        "layouts": {
          "maxItems": 30,
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "id": {
                "type": "string",
                "format": "uuid",
                "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
              },
              "name": {
                "type": "string",
                "minLength": 1,
                "maxLength": 80
              },
              "frames": {
                "minItems": 1,
                "maxItems": 5,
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
                }
              },
              "readingDirection": {
                "default": "ltr",
                "type": "string",
                "enum": [
                  "ltr",
                  "rtl"
                ]
              }
            },
            "required": [
              "id",
              "name",
              "frames"
            ]
          }
        },
        "ad": {
          "type": "object",
          "properties": {
            "product": {
              "type": "string",
              "minLength": 2,
              "maxLength": 2000
            },
            "audience": {
              "default": "",
              "type": "string",
              "maxLength": 1000
            },
            "message": {
              "default": "",
              "type": "string",
              "maxLength": 1000
            },
            "offer": {
              "default": "",
              "type": "string",
              "maxLength": 500
            },
            "callToAction": {
              "default": "",
              "type": "string",
              "maxLength": 200
            },
            "notes": {
              "default": "",
              "type": "string",
              "maxLength": 2000
            },
            "lengthSeconds": {
              "default": 60,
              "type": "integer",
              "minimum": 10,
              "maximum": 600
            },
            "tone": {
              "default": "",
              "type": "string",
              "maxLength": 200
            }
          },
          "required": [
            "product"
          ]
        },
        "repurpose": {
          "type": "object",
          "properties": {
            "items": {
              "default": [],
              "maxItems": 40,
              "type": "array",
              "items": {
                "type": "object",
                "properties": {
                  "id": {
                    "type": "string",
                    "minLength": 1,
                    "maxLength": 40
                  },
                  "kind": {
                    "type": "string",
                    "enum": [
                      "short",
                      "trailer",
                      "teaser",
                      "carousel",
                      "quote"
                    ]
                  },
                  "label": {
                    "default": "",
                    "type": "string",
                    "maxLength": 80
                  },
                  "panelIds": {
                    "default": [],
                    "maxItems": 100,
                    "type": "array",
                    "items": {
                      "type": "string",
                      "format": "uuid",
                      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
                    }
                  },
                  "lengthSeconds": {
                    "type": "integer",
                    "minimum": 15,
                    "maximum": 600
                  },
                  "aspect": {
                    "type": "string",
                    "enum": [
                      "16:9",
                      "9:16",
                      "1:1",
                      "4:5"
                    ]
                  },
                  "captions": {
                    "type": "string",
                    "enum": [
                      "off",
                      "bottom",
                      "center",
                      "two_line"
                    ]
                  },
                  "text": {
                    "default": "",
                    "type": "string",
                    "maxLength": 300
                  },
                  "title": {
                    "default": "",
                    "type": "string",
                    "maxLength": 150
                  },
                  "caption": {
                    "default": "",
                    "type": "string",
                    "maxLength": 2200
                  },
                  "hook": {
                    "default": "",
                    "type": "string",
                    "maxLength": 200
                  }
                },
                "required": [
                  "id",
                  "kind"
                ]
              }
            }
          }
        },
        "consistencyCheck": {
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
            "model": {
              "default": "",
              "type": "string",
              "maxLength": 200
            },
            "checks": {
              "default": {},
              "type": "object",
              "propertyNames": {
                "type": "string",
                "enum": [
                  "headcount",
                  "identity",
                  "outfit",
                  "props",
                  "location",
                  "expression",
                  "pose",
                  "framing",
                  "anatomy",
                  "text",
                  "style",
                  "palette",
                  "covered_faces"
                ]
              },
              "additionalProperties": {
                "type": "string",
                "enum": [
                  "off",
                  "flag",
                  "regenerate_once",
                  "regenerate_budget"
                ]
              }
            },
            "autoFixBudgetUsd": {
              "default": 2,
              "type": "number",
              "minimum": 0,
              "maximum": 10000
            }
          }
        }
      }
    },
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

