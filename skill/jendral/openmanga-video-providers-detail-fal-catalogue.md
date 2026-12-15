# fal.ai video model catalogue

Detail for `upstream/pr0h0__OpenManga/docs/VIDEO_PROVIDERS.md`. Researched 2026-10-13 from public docs only; prices and availability are as of that date. Open this file when choosing or configuring a specific fal endpoint: ids, inputs, durations, resolutions and prices for Wan, Kling, Veo, Seedance, Hailuo/MiniMax H3, Grok, Luma, Pika, PixVerse and Gemini Omni Flash.

## Model catalogue (ids, inputs, prices)
These tables were extracted from each model's `https://fal.ai/models/<id>/llms.txt`; the API page is `https://fal.ai/models/<id>/api`. All parameters are optional unless marked **req**. Durations given as strings in fal's schema are quoted.

### Wan (Alibaba)

| Endpoint id | Key inputs | Durations | Res / AR | Price |
|---|---|---|---|---|
| `fal-ai/wan-25-preview/image-to-video` | **prompt** (≤1500 chars), **image_url** (URL or data URI), `audio_url` (BGM), `negative_prompt` (≤500), `enable_prompt_expansion`=true, `seed`, `enable_safety_checker` | `"5"`,`"10"` | `480p`,`720p`,`1080p`(default) / AR follows the image | $0.05/s 480p, $0.10/s 720p, $0.15/s 1080p |
| `fal-ai/wan-25-preview/text-to-video` | same, plus `aspect_ratio` `16:9`,`9:16`,`1:1` | `"5"`,`"10"` | same | same |
| `fal-ai/wan/v2.2-a14b/image-to-video` | **image_url**, **prompt**, `end_image_url` (FLF), `num_frames` 17–161 (default 81), `frames_per_second` 4–60 (default 16), `negative_prompt`, `seed`, `resolution`, `aspect_ratio` `auto`/`16:9`/`9:16`/`1:1`, `num_inference_steps` (27), `guidance_scale` (3.5), `guidance_scale_2`, `shift`, `acceleration` `none`/`regular`, `interpolator_model` `none`/`film`/`rife`, `num_interpolated_frames`, `video_quality`, `enable_prompt_expansion` | Set by frames (81 frames at 16 fps ≈ 5 s) | `480p`,`580p`,`720p` | $0.04/s 480p, $0.06/s 580p, $0.08/s 720p ("video seconds at 16 fps") |
| `fal-ai/wan/v2.2-a14b/text-to-video` | same without the images | same | same | same |
| `fal-ai/wan/v2.2-5b/image-to-video` | similar to A14B | frames | `580p`,`720p` | **$0.15 per video** (flat) |
| `wan/v2.6/image-to-video` | **prompt**, **image_url** (URL or data URI, 240–7680 px), `audio_url`, `negative_prompt`, `enable_prompt_expansion`, `multi_shots`, `seed` | `"5"`,`"10"`,`"15"` | `720p`,`1080p` | $0.10/s 720p, $0.15/s 1080p |
| `wan/v2.6/image-to-video/flash` | same, plus `generate_audio` (default true; silent is "half as much") | same | same | $0.05/s 720p, $0.075/s 1080p **[ambiguous: whether this rate includes audio]** |
| `fal-ai/wan/v2.7/image-to-video` | `prompt`, `image_url` (≤20 MB), `end_image_url`, `video_url` (continuation), `audio_url`, `negative_prompt`, `seed` | 2–15 (int) | `720p`,`1080p` | $0.10/s 720p, $0.15/s 1080p |
| `alibaba/wan-3.0/image-to-video` | **start_image_url**, `end_image_url`, `prompt`, `audio` (default **true**), `enable_prompt_expansion`, `enable_thinking`, `seed` | 2–30 (int, default 5; `null` = model chooses) | `480p`,`720p`,`1080p`(default); AR `adaptive`,`16:9`,`4:3`,`1:1`,`3:4`,`9:16` | $0.05/s 480p, $0.10/s 720p, $0.20/s 1080p |
| `alibaba/wan-3.0/text-to-video` | (not fetched; same family) | | | |

### Kling (Kuaishou)
On fal, Kling has no `resolution` parameter. Comparing fal's prices with Kling's official table suggests that **standard means 720p and pro means 1080p** **[inferred]**.

| Endpoint id | Key inputs | Durations | AR | Price |
|---|---|---|---|---|
| `fal-ai/kling-video/v2.5-turbo/standard/image-to-video` | **prompt**, **image_url**, `negative_prompt` (default "blur, distort, and low quality"), `cfg_scale` 0–1 (0.5). No tail image. | `"5"`,`"10"` | from the image | $0.21 per 5 s, then $0.042/s |
| `fal-ai/kling-video/v2.5-turbo/pro/image-to-video` | same, plus `tail_image_url` (end frame) | `"5"`,`"10"` | from the image | $0.35 per 5 s, then $0.07/s |
| `fal-ai/kling-video/v2.5-turbo/pro/text-to-video` | **prompt**, `aspect_ratio`, `negative_prompt`, `cfg_scale` | `"5"`,`"10"` | `16:9`,`9:16`,`1:1` | $0.35 per 5 s |
| `fal-ai/kling-video/v2.6/pro/image-to-video` | **prompt**, **start_image_url**, `end_image_url`, `generate_audio` (default **true**), `voice_ids`, `negative_prompt` | `"5"`,`"10"` | from the image | $0.07/s no audio, $0.14/s audio, $0.168/s audio with voice |
| `fal-ai/kling-video/v3/standard/image-to-video` | `prompt` or `multi_prompt`, **start_image_url**, `end_image_url`, `generate_audio` (default **true**), `elements`, `shot_type`, `negative_prompt`, `cfg_scale` | `"3"`…`"15"` | from the image | $0.084/s no audio, $0.126/s audio |
| `fal-ai/kling-video/v3/pro/image-to-video` | same | `"3"`…`"15"` | from the image | $0.112/s no audio, $0.168/s audio, $0.196/s audio with voice |
| `fal-ai/kling-video/v3/pro/text-to-video` | same, plus `aspect_ratio` | `"3"`…`"15"` | `16:9`,`9:16`,`1:1` | same as v3 pro |
| `fal-ai/kling-video/v3/turbo/standard/image-to-video` | `prompt`/`multi_prompt`, **image_url** (jpg/png, ≤50 MB, ≥300 px, AR between 1:2.5 and 2.5:1) | `"3"`…`"15"` | from the image | $0.112/s |

Also listed on fal: `fal-ai/kling-video/o3/*` and `fal-ai/kling-video/v3/4k/*`.

**Note: `generate_audio` defaults to true on v2.6 and v3. Send `false` explicitly to get the cheaper silent rate.**

### Google Veo 3.1 Fast via fal
**[ambiguous] Availability:** these llms.txt pages still load, but the ids return *no metadata* from fal's model catalog API, and they do not appear in the image-to-video or text-to-video category listings. Kling, Wan and the others do appear. Check https://fal.ai/models/fal-ai/veo3.1/fast/image-to-video before shipping. Google's own Omni Flash is listed on fal (see below).

| Endpoint id | Key inputs | Durations | Res / AR | Price |
|---|---|---|---|---|
| `fal-ai/veo3.1/fast/image-to-video` | **prompt**, **image_url** (≥720p, 16:9 or 9:16, else cropped), `aspect_ratio` `auto`/`16:9`/`9:16`, `negative_prompt`, `resolution`, `generate_audio` (default **true**), `seed`, `auto_fix`, `safety_tolerance` `"1"`–`"6"` (default `"4"`) | `"4s"`,`"6s"`,`"8s"` (default 8s) | `720p`(default),`1080p`,`4k` | $0.10/s no audio, $0.15/s audio (720p/1080p); $0.30 / $0.35 at 4k |
| `fal-ai/veo3.1/fast` (t2v) | same without the image; `aspect_ratio` `16:9`,`9:16` | same | same | same |
| `fal-ai/veo3.1/fast/first-last-frame-to-video` | **first_frame_url**, **last_frame_url**, the rest as above | same | same | same |

### Seedance (ByteDance)
Most Seedance models are token-priced: tokens = (height × width × 24 fps × duration) / 1024. A 5 s clip is 48,600 tokens at 480p (864×480) and 108,000 tokens at 720p **[inferred dimensions; the result for 1080p matches fal's own $0.243 example]**.

| Endpoint id | Key inputs | Durations | Res / AR | Price |
|---|---|---|---|---|
| `fal-ai/bytedance/seedance/v1/pro/fast/image-to-video` | **prompt**, **image_url**, `aspect_ratio` (`21:9`,`16:9`,`4:3`,`1:1`,`3:4`,`9:16`,`auto`), `resolution`, `camera_fixed`, `seed` (-1 = random), `num_frames` 29–289. No end frame. | `"2"`…`"12"` | `480p`,`720p`,`1080p`(default) | $1.0 per 1M tokens (5 s 1080p ≈ $0.243) |
| `fal-ai/bytedance/seedance/v1/pro/image-to-video` | same, plus `end_image_url` | `"2"`…`"12"` | same | $2.5 per 1M tokens (5 s 1080p ≈ $0.62) |
| `fal-ai/bytedance/seedance/v1/lite/image-to-video` | **Deprecated.** Requests are re-routed to 1.0 Pro Fast, and `end_image_url` is ignored. | | | |
| `fal-ai/bytedance/seedance/v1.5/pro/image-to-video` | **prompt**, **image_url**, `end_image_url`, `aspect_ratio`, `resolution`, `camera_fixed`, `seed`, `generate_audio` (default **true**) | `"4"`…`"12"` | `480p`,`720p`(default),`1080p` | $2.4 per 1M tokens with audio, $1.2 without (5 s 720p with audio ≈ $0.26) |
| `bytedance/seedance-2.0/image-to-video` | **prompt**, **image_url** (JPEG/PNG/WebP ≤30 MB), `end_image_url`, `resolution`, `aspect_ratio` (`auto`,`21:9`,`16:9`,`4:3`,`1:1`,…), `generate_audio` (default **true**, **same price**), `bitrate_mode`, `codec` `auto`/`H264`/`H265`, `end_user_id` | `"auto"`,`"4"`…`"15"` | `480p`,`720p`(default),`1080p`,`4k` | $0.014 per 1k tokens (about $0.3034/s at 720p, $0.682/s at 1080p) |
| `bytedance/seedance-2.0/fast/image-to-video` | same; 480p and 720p only | same | | $0.0112 per 1k tokens (about $0.2419/s at 720p) |
| `bytedance/seedance-2.0/mini/image-to-video` | same; 480p and 720p only | same | | about $0.0721/s 480p, $0.1547/s 720p |
| `bytedance/seedance-2.0/text-to-video` | **prompt** plus the 2.0 options | same | | same as 2.0 |

Also listed on fal: `bytedance/seedance-2.5/*` and `bytedance/seedance-2.0/us/*`.

**Default `duration` is `"auto"` on 2.0. Always send it explicitly.**

### MiniMax Hailuo
On fal, Hailuo models other than 02 Standard have no resolution parameter; the page title states the resolution.

| Endpoint id | Key inputs | Durations | Res | Price |
|---|---|---|---|---|
| `fal-ai/minimax/hailuo-02/standard/image-to-video` | **prompt**, **image_url**, `end_image_url`, `resolution` `512P`/`768P`, `prompt_optimizer` (default true) | `"6"`,`"10"` | 512P / 768P | $0.045/s at 768P ($0.27 per 6 s); about $0.017/s at 512P |
| `fal-ai/minimax/hailuo-02/pro/image-to-video` | **prompt**, **image_url**, `end_image_url`, `prompt_optimizer` | 6 s (no parameter) | 1080p | $0.08/s ($0.48 per 6 s) |
| `fal-ai/minimax/hailuo-02/standard/text-to-video` | **prompt**, `duration`, `prompt_optimizer` | `"6"`,`"10"` | 768P | $0.045/s |
| `fal-ai/minimax/hailuo-2.3/standard/image-to-video` | **prompt**, **image_url**, `prompt_optimizer`. No end frame. | `"6"`,`"10"` | 768p | $0.28 per 6 s, $0.56 per 10 s |
| `fal-ai/minimax/hailuo-2.3/pro/image-to-video` | **prompt**, **image_url**, `prompt_optimizer` | 6 s | 1080p | $0.49 per video |
| `fal-ai/minimax/hailuo-2.3-fast/standard/image-to-video` | **prompt**, **image_url**, `prompt_optimizer` | `"6"`,`"10"` | 768p | $0.19 per 6 s, $0.32 per 10 s |
| `fal-ai/minimax/hailuo-2.3/standard/text-to-video` | **prompt**, `duration`, `prompt_optimizer` | `"6"`,`"10"` | 768p | $0.28 per 6 s |
| `minimax/h3/image-to-video` (current MiniMax flagship) | **prompt**, `image_url`, `end_image_url` (either may be given alone), `duration`, `resolution`, `seed`, `target_audio_url`, `prompt_expansion_mode` | 5–15 (int) | `480P`,`768P` native; `2K`(default),`4K` upscaled | $0.05/s 480P, $0.06/s 768P, $0.13/s 2K, $0.16/s 4K |

MiniMax now lists Hailuo 2.3 and 02 as **legacy** and treats H3 as current (https://platform.minimax.io/docs/guides/pricing-paygo.md).

### xAI Grok Imagine video

| Endpoint id | Key inputs | Durations | Res / AR | Price |
|---|---|---|---|---|
| `xai/grok-imagine-video/image-to-video` | **prompt**, **image_url**, `duration`, `resolution`, `aspect_ratio` (`auto`,`16:9`,`4:3`,`3:2`,`1:1`,`2:3`,`3:4`,`9:16`) | 1–15 (int, default 6) | `480p`,`720p`(default) | $0.05/s 480p, $0.07/s 720p, plus $0.002 per input image |
| `xai/grok-imagine-video/text-to-video` | **prompt**, `duration`, `resolution`, `aspect_ratio` | 1–15 | same | same, without the image fee |
| `xai/grok-imagine-video/v1.5/image-to-video` | **prompt**, **image_url**, `duration`, `resolution` | 1–15 | `480p`,`720p`,`1080p` | $0.08/s 480p, $0.14/s 720p, $0.25/s 1080p, plus $0.01 per image |
| `xai/grok-imagine-video/v1.5/lite/image-to-video` | same | 1–15 | same | **$0.02/s 480p, $0.03/s 720p**, $0.14/s 1080p, plus $0.01 per image (5 s 720p = $0.16) |

The fal schemas have no audio flag. **[ambiguous]** whether output includes audio.

### Luma Ray

| Endpoint id | Key inputs | Durations | Res / AR | Price |
|---|---|---|---|---|
| `fal-ai/luma-dream-machine/ray-2/image-to-video` | **prompt**, `image_url`, `end_image_url`, `aspect_ratio` (`16:9`,`9:16`,`4:3`,`3:4`,`21:9`,`9:21`), `loop`, `resolution` | `"5s"`,`"9s"` | `540p`(default), `720p` (2× price), `1080p` (4×) | $0.50 per 5 s at 540p; 9 s costs 2× |
| `fal-ai/luma-dream-machine/ray-2-flash/image-to-video` | same | same | same | $0.20 per 5 s at 540p |
| `fal-ai/luma-dream-machine/ray-2` (t2v) | **prompt**, `aspect_ratio`, `loop`, `resolution`, `duration` | same | same | $0.50 per 5 s at 540p |
| `luma/agent/ray/v3.2/image-to-video` (current) | **prompt**, `image_url`, `end_image_url` or `keyframes` + `keyframe_indexes`, `aspect_ratio` (`3:4`,`4:3`,`1:1`,`9:16`,`16:9`,`21:9`), `resolution`, `loop`, `hdr` | `"5s"` (10 s needs keyframes) | `540p`,`720p`,`1080p` | $0.15 per 5 s at 540p, $0.30 at 720p, $1.20 at 1080p |

**[ambiguous]** The Ray 2 ids are also missing from fal's catalog listing (same caveat as Veo 3.1).

### Pika

| Endpoint id | Key inputs | Durations | Res / AR | Price |
|---|---|---|---|---|
| `fal-ai/pika/v2.2/image-to-video` | **image_url**, **prompt**, `seed`, `negative_prompt`, `resolution`, `duration` | 5, 10 | `720p`,`1080p` | $0.20 per 5 s at 720p, $0.45 at 1080p |
| `fal-ai/pika/v2.2/text-to-video` | **prompt** plus `aspect_ratio` (`16:9`,`9:16`,`1:1`,`4:5`,`5:4`,`3:2`,`2:3`) | 5, 10 | same | same |
| `fal-ai/pika/v2.2/pikaframes` | **image_urls** (2–5 keyframes), `transitions` (≤25 s total), `prompt` | 5 s per transition by default | same | $0.04/s 720p, $0.06/s 1080p; 5 s minimum |

### Other notable models on fal
- `fal-ai/pixverse/v6/image-to-video`
  - Has a **`style` enum: `anime`, `3d_animation`, `clay`, `comic`, `cyberpunk`**.
  - Other inputs: duration 1–15, resolution `360p`/`540p`/`720p`/`1080p`, `generate_audio_switch`.
  - Price: $0.045/s at 720p without audio, $0.060/s with audio; $0.025/s at 360p.
  - Source: https://fal.ai/models/fal-ai/pixverse/v6/image-to-video/llms.txt
- `google/gemini-omni-flash/v1.1/image-to-video`
  - Inputs: **image_url**, `end_image_url`, `aspect_ratio` `16:9`/`9:16`, `resolution` `360p`/`720p`/`1080p`/`4k`, duration 3–10 (default 8).
  - Price: $0.03/s 360p, $0.10/s 720p, $0.15/s 1080p.
  - Source: https://fal.ai/models/google/gemini-omni-flash/v1.1/image-to-video/llms.txt
