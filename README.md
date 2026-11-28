# lemo-video-skill

Agent skill for making short films entirely in code — visuals, narrator voice,
music, and final MP4 — using the [Lemo-Opuscar](https://github.com/lemomo-ai/lemo-opuscar)
style library (99 film styles, no video model, no API key).

Upstream library by Lemomo (LemoLab). This repo packages our agent setup on top
of it: a verified Windows environment recipe, an offline browsable style
gallery builder, and the production workflow (treatment → frames → voice →
render → mix).

## What's here

| Path | What |
|---|---|
| `SKILL.md` | The skill: install, workflow, render/voice/mix commands, Windows pitfalls |
| `scripts/build_gallery.py` | Builds a standalone browsable gallery of all 99 styles (posters, search, category filters, click-to-copy slugs) |
| `assets/gallery-template.html` | Gallery page template (data injected by the script) |

## Quick start

```sh
git clone --depth 1 https://github.com/lemomo-ai/lemo-opuscar.git ~/lemo-opuscar
sh ~/lemo-opuscar/plugin/skills/lemo-opuscar/scripts/setup.sh

# browsable style gallery (open index.html in a browser)
python scripts/build_gallery.py ~/lemo-opuscar --out ./style-gallery

# then follow SKILL.md §2 for the film workflow
```

## Requirements

Node 20+, Python 3.11–3.13, ffmpeg 7+. Voice tier adds kokoro-onnx (offline
English TTS) and edge-tts (online, any language — Indonesian voices
`id-ID-GadisNeural`, `id-ID-ArdiNeural`). See SKILL.md for the full verified
setup.

## Licence notes

- `scripts/` and `assets/` in this repo: MIT.
- The Lemo-Opuscar library itself keeps its own licence (docs CC BY-NC 4.0;
  demo films CC BY 4.0; see its LICENSE file). This repo does not redistribute
  the library — the gallery builder reads a local clone.
