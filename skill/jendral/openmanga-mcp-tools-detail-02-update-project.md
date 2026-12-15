# OpenManga MCP tools — detail 02: update_project (part 1 of 3)

Verbatim sections from the generated upstream MCP catalogue; each gives description, scopes, sensitivity, idempotency, annotations, approval keys and wrapped endpoints where present, and input/output schemas.

### update_project

Change a project's title, description, type, language, reading direction, colour mode or `settings` (merged into the current settings: budgetUsd, narration voice/speed, `pronunciation` (the whole dictionary: [{ term, spoken, caseSensitive?, wholeWord? }], applied only to what the voice says; segments whose spoken text changes get stale audio), lettering defaults, imageQuality, `video` for scene-break fades, a watermark (an image of this project), intro/outro cards and `hooks` (up to 10 alternative openings for a panel-cut video, the whole list: [{ id (a new UUID), label, text (what the narrator says, up to 600 characters), panelIds (1-6 panels shown under it), title?, thumbnailHeadline? }]; render one with create_export video_panels `video.hookId`) and `music` ({ assetId, volume 0-1, duck: true lowers it while the narration speaks }; uploading the track needs the OpenManga UI), `ad` (an ad's brief; write_ad_script writes the script from it), ...). Raising or clearing the budget cap is sensitive and may need the user's approval. The format cannot change once pages exist.

- **Scopes:** `projects:write`
- **Sensitivity:** sensitive-write (the most sensitive action; each call is classified by what it does)
- **Idempotent:** yes
- **Annotations:** readOnly=false, destructive=true, idempotent=true, openWorld=false
- **Approval action keys:** `project.update`, `project.budget`, `project.storage_policy`, `project.owner_settings`
- **Wraps:** `PATCH /api/projects/:projectId`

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
    "settings": {
      "type": "object",
      "properties": {
        "format": {
          "type": "string",
          "enum": [
            "comic",
            "film",
            "vertical"
          ]
        },
        "storage": {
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
        },
        "filmFrame": {
          "type": "string",
          "enum": [
            "16:9",
            "9:16"
          ]
        },
        "pageWidth": {
          "type": "integer",
          "minimum": 256,
          "maximum": 8000
        },
        "pageHeight": {
          "type": "integer",
          "minimum": 256,
          "maximum": 20000
        },
        "pageGutter": {
          "type": "number",
          "minimum": 0,
          "maximum": 0.1
        },
        "pageMargin": {
          "type": "number",
          "minimum": 0,
          "maximum": 0.2
        },
        "imageQuality": {
          "type": "string",
          "enum": [
            "low",
            "medium",
            "high"
          ]
        },
        "referencePolicy": {
          "type": "string",
          "enum": [
            "all",
            "main"
          ]
        },
        "batchPolicy": {
          "type": "string",
          "enum": [
            "interactive",
            "images",
            "hybrid",
            "cheapest"
          ]
        },
        "narrationVoice": {
          "type": "string"
        },
        "narrationSpeed": {
          "type": "number",
          "minimum": 0.5,
          "maximum": 2
        },
        "narrationWordsPerPanel": {
          "type": "integer",
          "minimum": 5,
          "maximum": 80
        },
        "targetRuntime": {
          "anyOf": [
            {
              "type": "object",
              "properties": {
                "minutes": {
                  "type": "number",
                  "minimum": 1,
                  "maximum": 600
                },
                "wordsPerMinute": {
                  "default": 150,
                  "type": "integer",
                  "minimum": 80,
                  "maximum": 260
                },
                "minShotSeconds": {
                  "default": 4,
                  "type": "number",
                  "minimum": 1,
                  "maximum": 30
                },
                "maxShotSeconds": {
                  "default": 8,
                  "type": "number",
                  "minimum": 2,
                  "maximum": 60
                }
              },
              "required": [
                "minutes"
              ]
            },
            {
              "type": "null"
            }
          ]
        },
        "referenceMaxWidth": {
          "type": "integer",
          "minimum": 16,
          "maximum": 2048
        },
        "referenceMaxHeight": {
          "type": "integer",
          "minimum": 16,
          "maximum": 2048
        },
        "webtoonGap": {
          "type": "integer",
          "minimum": 0,
          "maximum": 1000
        },
        "webtoonChunkHeight": {
          "type": "integer",
          "minimum": 1000,
          "maximum": 40000
        },
        "webtoonWidth": {
          "type": "integer",
          "minimum": 320,
          "maximum": 2000
        },
        "worldNotes": {
          "type": "string"
        },
        "author": {
          "type": "string"
        },
        "youtubePackage": {
          "type": "object",
          "properties": {
            "titles": {
              "default": [],
              "maxItems": 8,
              "type": "array",
              "items": {
                "type": "string",
                "maxLength": 100
              }
            },
            "description": {
              "default": "",
              "type": "string",
              "maxLength": 4500
            },
            "tags": {
              "default": [],
              "maxItems": 30,
              "type": "array",
              "items": {
                "type": "string",
                "maxLength": 60
              }
            },
            "pinnedComment": {
              "default": "",
              "type": "string",
              "maxLength": 2000
            },
            "thumbnailHeadlines": {
              "default": [],
              "maxItems": 8,
              "type": "array",
              "items": {
                "type": "string",
                "maxLength": 60
              }
            }
          }
        },
        "publishingSources": {
          "type": "object",
          "properties": {
            "youtubeText": {
              "type": "string"
            },
            "youtubeTextAt": {
              "type": "string"
            },
            "thumbnailTitle": {
              "type": "string"
            }
          }
        },
        "thumbnail": {
          "type": "object",
          "properties": {
            "assetId": {
              "type": "string",
              "format": "uuid",
              "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
            },
            "title": {
              "default": "",
              "type": "string",
              "maxLength": 120
            },
            "subtitle": {
              "default": "",
              "type": "string",
              "maxLength": 120
            },
            "side": {
              "default": "left",
              "type": "string",
              "enum": [
                "left",
                "right"
              ]
            }
          },
          "required": [
            "assetId"
          ]
        },
        "thumbnailStyle": {
          "type": "object",
          "properties": {
            "side": {
              "default": "left",
              "type": "string",
              "enum": [
                "left",
                "right"
              ]
            }
          }
        },
        "youtubeRules": {
          "type": "object",
          "properties": {
            "titleRules": {
              "default": "",
              "type": "string",
              "maxLength": 1000
            },
            "descriptionTemplate": {
              "default": "",
              "type": "string",
              "maxLength": 4000
            },
            "tags": {
              "default": [],
              "maxItems": 30,
              "type": "array",
              "items": {
                "type": "string",
                "minLength": 1,
                "maxLength": 60
              }
            }
          }
        },
        "channelProfile": {
          "anyOf": [
            {
              "type": "object",
              "properties": {
                "id": {
                  "type": "string",
                  "format": "uuid",
                  "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
                },
                "name": {
                  "type": "string",
                  "maxLength": 80
                },
                "appliedAt": {
                  "type": "string"
                }
              },
              "required": [
                "id",
                "name",
                "appliedAt"
              ]
            },
            {
              "type": "null"
            }
          ]
        },
        "lettering": {
          "type": "object",
          "properties": {
            "autoPlace": {
              "type": "boolean"
            },
            "autoFit": {
              "type": "boolean"
            },
            "maxWidth": {
              "type": "number",
              "minimum": 0.1,
              "maximum": 1
            },
            "types": {
              "type": "object",
              "properties": {
                "normal": {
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
                "thought": {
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
