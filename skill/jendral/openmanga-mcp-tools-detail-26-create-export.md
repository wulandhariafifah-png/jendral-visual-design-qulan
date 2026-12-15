# OpenManga MCP tools — detail 26: create_export

Verbatim sections from the generated upstream MCP catalogue; each gives description, scopes, sensitivity, idempotency, annotations, approval keys and wrapped endpoints where present, and input/output schemas.

### create_export

Queue an export job: pages as PNG/JPG, PDF (including Amazon KDP print sizes with full bleed; `pdf.toc` adds a contents page, `pdf.rectoChapters` blank pages so chapters open on a right-hand page, `pdf.metadata` the title, author, subject, keywords and language), a print cover (`print_cover`: one PDF with back, spine and front plus bleed, the spine sized from the interior's page count and `print.paper`; needs the project cover art and a print `pdf.pageSize`), a print preflight (`print_preflight`: a JSON report of the PDF the same `pdf` options make: resolution, total ink, colour shift, fonts, lettering outside the safe area, page count), layered files for finishing in Photoshop or Clip Studio (`psd_pages`: one layered PSD per page with a group per panel of its art, frame and hidden layout guide, then effects, captions and dialogue as named layers; `layered_package`: per page the text-free page, the lettering as SVG and every layer as its own PNG, with manifest.json giving each file's placement, stacking order and text), CBZ comic archive, fixed-layout EPUB, webtoon strip, YouTube package (the newest full video of the scope with its thumbnail, subtitles, chapter timestamps and publishing text), ZIP package, project JSON, narration audio, timeline, agent package, or video (pages / panels; `video.aspect` 16:9, 9:16 or 1:1), or a Shorts cut (`video_shorts` with `panelIds` from suggest_shorts or suggest_repurpose; `label` names the file, e.g. Trailer; `video.captions` bottom, center or two_line draws the narration into the picture; `video.hook` is a line the narrator says before the first shot), a hook variant (`video.hookId`, one of the project's settings.video.hooks: alternative openings, each its own narration over chosen panels, then the intro card and the film; video_panels only), or repurposed images (`carousel`: the panelIds as 1:1 or 4:5 images, zipped; `quote_image`: the first panel with `still.text` set on it). `social` { title, caption } ships as a caption file. `language`: for pages, PDF, CBZ, EPUB and webtoon the translated lettering edition (translate_lettering), for narration and video the narration track. `target` (an export_targets key, e.g. webtoon_canvas, kdp_paperback) checks the files made against that platform's limits (the job's result.targetCheck). `provenance`=true ships a provenance record (`_provenance.json` and `.md`, as get_provenance) with the files. Deterministic composition, no AI calls and nothing spent; still treated as sensitive (may need approval). Run get_project_checks check=readiness first; acknowledgeIssues=true exports despite reported issues. Asynchronous: returns the job (not a file); poll get_job until completed, which then lists the files, or list_exports.

- **Scopes:** `exports:create`
- **Sensitivity:** sensitive-write (the most sensitive action; each call is classified by what it does)
- **Idempotent:** no — accepts `idempotencyKey`
- **Annotations:** readOnly=false, destructive=true, idempotent=false, openWorld=false
- **Approval action keys:** `project.export`
- **Wraps:** `POST /api/projects/:projectId/exports`

<details><summary>Input schema</summary>

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "kind": {
      "type": "string",
      "enum": [
        "png_pages",
        "jpg_pages",
        "pdf",
        "cbz",
        "epub",
        "webtoon",
        "zip_package",
        "project_json",
        "narration_audio",
        "timeline",
        "agent_package",
        "video_pages",
        "video_panels",
        "video_shorts",
        "youtube_package",
        "carousel",
        "quote_image",
        "print_cover",
        "print_preflight",
        "psd_pages",
        "layered_package"
      ]
    },
    "chapterId": {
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
    "pageIds": {
      "maxItems": 500,
      "type": "array",
      "items": {
        "type": "string",
        "format": "uuid",
        "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
      }
    },
    "panelIds": {
      "minItems": 1,
      "maxItems": 100,
      "type": "array",
      "items": {
        "type": "string",
        "format": "uuid",
        "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
      }
    },
    "label": {
      "type": "string",
      "maxLength": 60
    },
    "social": {
      "type": "object",
      "properties": {
        "title": {
          "default": "",
          "type": "string",
          "maxLength": 150
        },
        "caption": {
          "default": "",
          "type": "string",
          "maxLength": 2200
        }
      }
    },
    "still": {
      "default": {
        "aspect": "4:5",
        "text": ""
      },
      "type": "object",
      "properties": {
        "aspect": {
          "default": "4:5",
          "type": "string",
          "enum": [
            "1:1",
            "4:5"
          ]
        },
        "text": {
          "default": "",
          "type": "string",
          "maxLength": 300
        }
      }
    },
    "scale": {
      "default": 1,
      "type": "number",
      "minimum": 0.25,
      "maximum": 3
    },
    "jpgQuality": {
      "default": 90,
      "type": "integer",
      "minimum": 40,
      "maximum": 100
    },
    "pdf": {
      "default": {
        "pageSize": "source",
        "marginMm": 0,
        "bleedMm": 0,
        "dpi": 300,
        "rectoChapters": false,
        "toc": false
      },
      "type": "object",
      "properties": {
        "pageSize": {
          "default": "source",
          "type": "string",
          "enum": [
            "source",
            "A4",
            "A5",
            "B5",
            "letter",
            "tankobon",
            "kdp_5x8",
            "kdp_5_5x8_5",
            "kdp_6x9",
            "kdp_7x10",
            "kdp_8_5x11"
          ]
        },
        "marginMm": {
          "default": 0,
          "type": "number",
          "minimum": 0,
          "maximum": 50
        },
        "bleedMm": {
          "default": 0,
          "type": "number",
          "minimum": 0,
          "maximum": 10
        },
        "dpi": {
          "default": 300,
          "type": "integer",
          "minimum": 72,
          "maximum": 600
        },
        "readingDirection": {
          "type": "string",
          "enum": [
            "ltr",
            "rtl",
            "vertical"
          ]
        },
        "rectoChapters": {
          "default": false,
          "type": "boolean"
        },
        "toc": {
          "default": false,
          "type": "boolean"
        },
        "metadata": {
          "type": "object",
          "properties": {
            "title": {
              "type": "string",
              "maxLength": 300
            },
            "author": {
              "type": "string",
              "maxLength": 200
            },
            "subject": {
              "type": "string",
              "maxLength": 2000
            },
            "keywords": {
              "maxItems": 30,
              "type": "array",
              "items": {
                "type": "string",
                "minLength": 1,
                "maxLength": 60
              }
            },
            "language": {
              "type": "string",
              "minLength": 2,
              "maxLength": 16
            }
          }
        }
      }
    },
    "print": {
      "default": {
        "paper": "white"
      },
      "type": "object",
      "properties": {
        "paper": {
          "default": "white",
          "type": "string",
          "enum": [
            "white",
            "cream",
            "color"
          ]
        },
        "pageCount": {
          "type": "integer",
          "minimum": 1,
          "maximum": 2000
        },
        "paperThicknessMm": {
          "type": "number",
          "minimum": 0.03,
          "maximum": 0.3
        }
      }
    },
    "webtoon": {
      "default": {
        "split": true,
        "exactHeight": false,
        "format": "jpg"
      },
      "type": "object",
      "properties": {
        "width": {
          "type": "integer",
          "minimum": 320,
          "maximum": 2000
        },
        "gap": {
          "type": "integer",
          "minimum": 0,
          "maximum": 1000
        },
        "split": {
          "default": true,
          "type": "boolean"
        },
        "maxChunkHeight": {
          "type": "integer",
          "minimum": 1000,
          "maximum": 40000
        },
        "exactHeight": {
          "default": false,
          "type": "boolean"
        },
        "format": {
          "default": "jpg",
          "type": "string",
          "enum": [
            "png",
            "jpg"
          ]
        }
      }
    },
    "audio": {
      "default": {
        "format": "mp3",
        "normalize": true
      },
      "type": "object",
      "properties": {
        "format": {
          "default": "mp3",
          "type": "string",
          "enum": [
            "wav",
            "mp3",
            "ogg"
          ]
        },
        "normalize": {
          "default": true,
          "type": "boolean"
        }
      }
    },
    "includeAssets": {
      "default": true,
      "type": "boolean"
    },
    "video": {
      "default": {
        "fps": 30,
        "minHoldMs": 2500,
        "framing": "width",
        "pageHeightRatio": 0.96,
        "maxScrollPxPerSec": 60,
        "zoom": 0.06,
        "breathMs": 150
      },
      "type": "object",
      "properties": {
        "height": {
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
        },
        "fps": {
          "default": 30,
          "type": "integer",
          "minimum": 12,
          "maximum": 60
        },
        "minHoldMs": {
          "default": 2500,
          "type": "integer",
          "minimum": 500,
          "maximum": 30000
        },
        "framing": {
          "default": "width",
          "type": "string",
          "enum": [
            "width",
            "height",
            "scroll"
          ]
        },
        "pageWidthRatio": {
          "type": "number",
          "minimum": 0.3,
          "maximum": 1
        },
        "pageHeightRatio": {
          "default": 0.96,
          "type": "number",
          "minimum": 0.5,
          "maximum": 1
        },
        "maxScrollPxPerSec": {
          "default": 60,
          "type": "number",
          "minimum": 10,
          "maximum": 400
        },
        "zoom": {
          "default": 0.06,
          "type": "number",
          "minimum": 0,
          "maximum": 0.2
        },
        "breathMs": {
          "default": 150,
          "type": "integer",
          "minimum": 0,
          "maximum": 2000
        },
        "maxDurationMs": {
          "type": "integer",
          "minimum": 10000,
          "maximum": 86400000
        },
        "aspect": {
          "type": "string",
          "enum": [
            "16:9",
            "9:16",
            "1:1"
          ]
        },
        "shortsSeconds": {
          "type": "integer",
          "minimum": 15,
          "maximum": 600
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
        "hook": {
          "type": "string",
          "maxLength": 200
        },
        "hookId": {
          "type": "string",
          "format": "uuid",
          "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
        }
      }
    },
    "language": {
      "type": "string",
      "minLength": 2,
      "maxLength": 16
    },
    "target": {
      "type": "string",
      "maxLength": 40
    },
    "provenance": {
      "default": false,
      "type": "boolean"
    },
    "acknowledgeIssues": {
      "default": false,
      "type": "boolean"
    },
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
    "kind",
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
    "job": {
      "type": "object",
      "properties": {},
      "additionalProperties": {}
    }
  },
  "required": [
    "job"
  ],
  "additionalProperties": {}
}
```

</details>

