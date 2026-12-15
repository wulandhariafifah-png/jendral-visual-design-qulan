# Cheapest 5-second clip comparison

Detail for `upstream/pr0h0__OpenManga/docs/VIDEO_PROVIDERS.md`. Researched 2026-10-13 from public docs only; prices and availability are as of that date. Open this file when comparing providers/models on 5-second cost, aspect ratios, first+last frame, native audio, or the weak-evidence 'best for' notes.

## Cheapest way to get a 5 s clip

Prices are list prices at the cheapest settings: audio off where it is optional, and only the image fee where one applies. Some models have no 5 s option; for those the table shows the nearest duration in brackets.

| Provider / model | 480p (or lowest) | 720p | Durations | Aspect ratios | First+last frame | Native audio | Best for (weak evidence, see note) |
|---|---|---|---|---|---|---|---|
| fal Wan 2.2 A14B | **$0.20** | $0.40 | ~1–10 s via frames | auto, 16:9, 9:16, 1:1 | yes (`end_image_url`) | no | cheap stylised / anime-friendly open model |
| fal Wan 2.2 5B | $0.15 flat (580p) | $0.15 | frames | auto, 16:9, 9:16, 1:1 | no | no | drafts |
| fal Wan 2.5 preview | $0.25 | $0.50 | 5, 10 | from image (t2v: 16:9, 9:16, 1:1) | no | `audio_url` input only; native audio not in schema [ambiguous] | general |
| fal Wan 3.0 | $0.25 | $0.50 | 2–30 | adaptive, 16:9, 4:3, 1:1, 3:4, 9:16 | yes | yes (default on) | general, long clips |
| fal Kling 2.5 Turbo std / pro | — | $0.21 (std) | 5, 10 | from image | pro only (`tail_image_url`) | no | realistic, strong motion |
| fal Kling 3.0 std | — | $0.42 | 3–15 | from image | yes | yes (+50%) | realistic, cinematic; good stylisation |
| fal Veo 3.1 Fast [availability ambiguous] | — | [4 s $0.40 / 6 s $0.60] | 4, 6, 8 | 16:9, 9:16 | yes (separate endpoint) | yes (on by default; $0.15/s) | realistic with dialogue and SFX |
| Gemini API Veo 3.1 Fast | — | [4 s $0.40 / 6 s $0.60] (audio included) | 4, 6, 8 | 16:9, 9:16 | yes (`lastFrame`) | always on | realistic |
| Gemini API Veo 3.1 Lite | — | [4 s $0.20 / 6 s $0.30] | 4, 6, 8 | 16:9, 9:16 | yes | always on | cheap realistic |
| fal Seedance 1.0 Pro Fast | **≈$0.05** | ≈$0.11 | 2–12 | 21:9, 16:9, 4:3, 1:1, 3:4, 9:16, auto | no | no | best value; realistic and anime |
| fal Seedance 1.5 Pro | ≈$0.06 (silent) | ≈$0.13 silent / $0.26 audio | 4–12 | same | yes | yes | general |
| fal Seedance 2.0 / Fast / Mini | ≈$0.68 / $0.54 / $0.36 | ≈$1.52 / $1.21 / $0.77 | 4–15, auto | auto, 21:9, 16:9, 4:3, 1:1, 3:4, 9:16 | yes | yes (same price) | top of blind i2v leaderboards (realistic) |
| fal Hailuo 02 Standard | [6 s $0.10 at 512P] | [6 s $0.27 at 768P] | 6, 10 | from image | yes | no | stylised and anime; good physics |
| fal Hailuo 2.3 Fast / Std | — | [6 s $0.19 / $0.28 at 768p] | 6, 10 | from image | no | no | stylised and anime |
| fal MiniMax H3 | $0.25 | $0.30 (768P) | 5–15 | from image | yes | `target_audio_url` input; native unclear | general |
| fal Grok Imagine v1.5 Lite | **$0.11** | $0.16 | 1–15 | from image | no | unclear | cheapest drafts |
| fal Grok Imagine (v1) | $0.25 | $0.35 | 1–15 | auto, 16:9, 4:3, 3:2, 1:1, 2:3, 3:4, 9:16 | no | unclear | general |
| fal Luma Ray 2 Flash / Ray 2 | $0.20 / $0.50 (540p) | $0.40 / $1.00 | 5, 9 | 16:9, 9:16, 4:3, 3:4, 21:9, 9:21 | yes | no | realistic, cinematic camera |
| fal Luma Ray 3.2 | $0.15 (540p) | $0.30 | 5 (10 with keyframes) | 3:4, 4:3, 1:1, 9:16, 16:9, 21:9 | yes | no | realistic, HDR |
| fal Pika 2.2 | — | $0.20 | 5, 10 | from image (t2v: 7 ratios) | via Pikaframes | no | cartoon, effects |
| fal PixVerse v6 | $0.13 (360p) / $0.18 (540p) | $0.23 | 1–15 | from image | no | optional | **anime / cartoon** (`style: anime`) |
| Runway gen4_turbo (direct) | — | $0.25 | 2–10 | 1280:720, 720:1280, 1104:832, 832:1104, 960:960, 1584:672 | no | no | realistic |
| Kling 2.5 Turbo (direct) | — | $0.21 | 5, 10 | from image | yes (v3: `last_frame`) | v2.6/v3 | realistic |

**Note on "best for".** No source did a head-to-head anime test.
- Seedance 2.0 leads Artificial Analysis blind i2v votes, and Kling 3.0 leads one video arena. Veo 3.1 is the most polished at audio. These rankings measure general, mostly realistic quality: https://techsy.io/en/blog/best-ai-video-models , https://atlascloud.ai/blog/guides/best-ai-video-generation-models-2026
- PixVerse is the only model a review singles out for anime and stylised work, and it is the only one with an explicit `anime` style parameter: https://atlascloud.ai/blog/guides/best-ai-video-generation-models-2026
- Kling is described as strong at stylisation: https://www.kapwing.com/resources/seedance-vs-veo-vs-kling-text-to-video-comparison-2026
- Treat this column as a starting point for an A/B test with our own manga panels, not as a fact.
