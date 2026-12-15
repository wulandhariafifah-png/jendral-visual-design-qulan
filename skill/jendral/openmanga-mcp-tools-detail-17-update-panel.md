# OpenManga MCP tools — detail 17: update_panel, manage_panel_outfits

Verbatim sections from the generated upstream MCP catalogue; each gives description, scopes, sensitivity, idempotency, annotations, approval keys and wrapped endpoints where present, and input/output schemas.

### update_panel

Edit a panel: shot type, camera angle, story beat, cast (characterVersionIds), location and prop versions, prompt override, frame, scene, approval status, video shot settings (`video`, only the fields given change: motion, fade at the cut, disabled, holdMs, clipAssetId (one of its clips from video_clips list, null for the still), clipPrompt (what moves in its next clip), clipAudio mute|mix (a clip's own sound under the narration), onScreenText { text, position top|center|bottom, style headline|caption|cta } or null: text over the shot for its whole hold, e.g. an ad's offer or call to action), comic effects drawn over the art without AI (`effects`: up to 6 of speed, focus, impact, tone, rain, snow, dust, glow, flashback, each with optional x, y, angle, density, strength, size, color; null removes them), the layout guide (`guide`: { assetId, strength: loose|strict }, an image asset of the project, e.g. from manage_assets list, sent with generation for composition and poses only; null removes it; uploading a new sketch needs the OpenManga UI), alt text (`altText`: what the panel shows, for readers who cannot see it, used in EPUBs and the series reader; null makes it from the beat, dialogue and sound effects; get_accessibility lists what is missing); and/or save a new PanelSpec version (`spec`: the whole spec object, shaped like get_panel specs[0].spec; its optional `direction` holds the directing: cameraHeight ground|knee|waist|eye|above|overhead, lens ultra-wide|wide|normal|telephoto|macro, depthOfField deep|shallow, purpose establish|reveal|reaction|insert|action|dialogue|transition, focus (the focus subject), and figures[] per characterId with view frontal|three-quarter|profile|back|over-the-shoulder|pov, facing camera|screen-left|screen-right|away, eyeLine, depth foreground|midground|background, holding). Locked panels are read-only. Setting approvalStatus to approved/locked is sensitive. Nothing is generated; use generate_panel for artwork.

- **Scopes:** `panels:write`
- **Sensitivity:** sensitive-write (the most sensitive action; each call is classified by what it does)
- **Idempotent:** yes
- **Annotations:** readOnly=false, destructive=true, idempotent=true, openWorld=false
- **Approval action keys:** `panel.update`, `panel.approve`
- **Wraps:** `PATCH /api/panels/:id`, `PUT /api/panels/:id/spec`

<details><summary>Input schema</summary>

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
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
    "effects": {
      "anyOf": [
        {
          "maxItems": 6,
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "type": {
                "type": "string",
                "enum": [
                  "speed",
                  "focus",
                  "impact",
                  "tone",
                  "rain",
                  "snow",
                  "dust",
                  "glow",
                  "flashback"
                ]
              },
              "x": {
                "default": 0.5,
                "type": "number",
                "minimum": 0,
                "maximum": 1
              },
              "y": {
                "default": 0.5,
                "type": "number",
                "minimum": 0,
                "maximum": 1
              },
              "angle": {
                "default": 0,
                "type": "number",
                "minimum": -360,
                "maximum": 360
              },
              "density": {
                "default": 0.5,
                "type": "number",
                "minimum": 0,
                "maximum": 1
              },
              "strength": {
                "default": 0.8,
                "type": "number",
                "minimum": 0,
                "maximum": 1
              },
              "size": {
                "default": 0.35,
                "type": "number",
                "minimum": 0.05,
                "maximum": 1
              },
              "color": {
                "default": "#000000",
                "type": "string",
                "pattern": "^#[0-9a-fA-F]{6}$"
              }
            },
            "required": [
              "type"
            ]
          }
        },
        {
          "type": "null"
        }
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
    "shotType": {
      "type": "string",
      "enum": [
        "extreme-wide",
        "wide",
        "full",
        "medium",
        "medium-close",
        "close",
        "extreme-close",
        "insert"
      ]
    },
    "cameraAngle": {
      "anyOf": [
        {
          "type": "string",
          "enum": [
            "eye-level",
            "low",
            "high",
            "birds-eye",
            "worms-eye",
            "over-shoulder",
            "dutch",
            "pov"
          ]
        },
        {
          "type": "null"
        }
      ]
    },
    "storyBeat": {
      "type": "string",
      "maxLength": 2000
    },
    "locationVersionId": {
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
    "characterVersionIds": {
      "maxItems": 12,
      "type": "array",
      "items": {
        "type": "string",
        "format": "uuid",
        "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
      }
    },
    "propVersionIds": {
      "maxItems": 12,
      "type": "array",
      "items": {
        "type": "string",
        "format": "uuid",
        "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
      }
    },
    "promptOverride": {
      "anyOf": [
        {
          "type": "string",
          "maxLength": 32000
        },
        {
          "type": "null"
        }
      ]
    },
    "seam": {
      "anyOf": [
        {
          "type": "object",
          "properties": {
            "kind": {
              "default": "gap",
              "type": "string",
              "enum": [
                "gap",
                "butt",
                "bleed",
                "dissolve",
                "fade"
              ]
            },
            "size": {
              "type": "integer",
              "minimum": 0,
              "maximum": 2000
            },
            "color": {
              "type": "string",
              "pattern": "^#[0-9a-fA-F]{6}$"
            }
          }
        },
        {
          "type": "null"
        }
      ]
    },
    "video": {
      "anyOf": [
        {
          "type": "object",
          "properties": {
            "motion": {
              "type": "string",
              "enum": [
                "auto",
                "static",
                "pan-left",
                "pan-right",
                "pan-up",
                "pan-down",
                "push-in",
                "pull-out"
              ]
            },
            "fade": {
              "type": "string",
              "enum": [
                "auto",
                "on",
                "off"
              ]
            },
            "disabled": {
              "type": "boolean"
            },
            "holdMs": {
              "anyOf": [
                {
                  "type": "integer",
                  "minimum": 500,
                  "maximum": 60000
                },
                {
                  "type": "null"
                }
              ]
            },
            "clipAssetId": {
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
            "clipPrompt": {
              "anyOf": [
                {
                  "type": "string",
                  "maxLength": 1500
                },
                {
                  "type": "null"
                }
              ]
            },
            "clipAudio": {
              "type": "string",
              "enum": [
                "mute",
                "mix"
              ]
            },
            "onScreenText": {
              "anyOf": [
                {
                  "type": "object",
                  "properties": {
                    "text": {
                      "type": "string",
                      "minLength": 1,
                      "maxLength": 200
                    },
                    "position": {
                      "default": "bottom",
                      "type": "string",
                      "enum": [
                        "top",
                        "center",
                        "bottom"
                      ]
                    },
                    "style": {
                      "default": "caption",
                      "type": "string",
                      "enum": [
                        "headline",
                        "caption",
                        "cta"
                      ]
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
        {
          "type": "null"
        }
      ]
    },
    "guide": {
      "anyOf": [
        {
          "type": "object",
          "properties": {
            "assetId": {
              "type": "string",
              "format": "uuid",
              "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
            },
            "strength": {
              "default": "loose",
              "type": "string",
              "enum": [
                "loose",
                "strict"
              ]
            },
            "pose": {
              "default": "",
              "type": "string",
              "maxLength": 800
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
    "promptDraft": {
      "type": "null"
    },
    "approvalStatus": {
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
    "altText": {
      "anyOf": [
        {
          "type": "string",
          "maxLength": 2000
        },
        {
          "type": "null"
        }
      ]
    },
    "panelId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "spec": {
      "description": "A complete PanelSpec to save as a new spec version.",
      "type": "object",
      "propertyNames": {
        "type": "string"
      },
      "additionalProperties": {}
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

### manage_panel_outfits

get: what each character on the panel wears, where that was decided, and the outfits they could wear. set: dress a character in an outfit from this panel onward (until the next change, across chapters) or on this panel only. remove: delete an outfit change (assignmentId); the panels it covered fall back to the previous one.

- **Scopes:** `panels:read`, `panels:write` — per action, see description
- **Sensitivity:** write (the most sensitive action; each call is classified by what it does)
- **Idempotent:** yes
- **Annotations:** readOnly=false, destructive=false, idempotent=true, openWorld=false
- **Approval action keys:** `panel.outfit`
- **Wraps:** `GET /api/panels/:id/outfits`, `PUT /api/panels/:id/outfits`, `DELETE /api/outfit-assignments/:id`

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
        "remove"
      ]
    },
    "panelId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "set": {
      "type": "object",
      "properties": {
        "characterId": {
          "type": "string",
          "format": "uuid",
          "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
        },
        "outfitId": {
          "type": "string",
          "format": "uuid",
          "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
        },
        "scope": {
          "type": "string",
          "enum": [
            "onward",
            "panel"
          ]
        }
      },
      "required": [
        "characterId",
        "outfitId",
        "scope"
      ]
    },
    "assignmentId": {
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

