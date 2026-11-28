---
name: lemo-opuscar
description: Use when user asks to make a video, film, or animation.
---

# Lemo-Opuscar

Code-made short films: HTML/CSS/JS/Python pages rendered frame by frame in a
headless browser, then muxed to MP4. 99 style guides (watercolor, blueprint,
neon tubes, ukiyo-e, isometric infographic, ...). No video model, no API key.

Upstream library: https://github.com/lemomo-ai/lemo-opuscar (by Lemomo/LemoLab).

## 1. Get the library

```sh
git clone --depth 1 https://github.com/lemomo-ai/lemo-opuscar.git "$HOME/lemo-opuscar"
export LIB="$HOME/lemo-opuscar"
sh "$LIB/plugin/skills/lemo-opuscar/scripts/setup.sh"     # prints LIB=... and missing tools
```

Needs Node 20+, Python 3.11-3.13, ffmpeg 7+. `setup.sh deps` installs the core
tier; on Windows/Git Bash it fails on the requirements paths — install those
manually instead (see Environment below).

## 2. Follow the library's own workflow

Read `$LIB/AGENTS.md` and do what it says. In short:

1. Pick a style from `$LIB/styles/README.md` (or the gallery, step 3).
2. **Write `TREATMENT.md` first** — before opening the style's `DEMO.md`.
3. Render style frames and check them against `STYLE.md`.
4. Produce: voice → check → score → animation → mix → render.
5. Self-check and deliver.

Never edit `core/` or `styles/`. Never build a film inside `styles/`; copy what
you need into the project folder (`<name>/` beside the library).

## 3. Style gallery (browsable, offline)

```sh
python scripts/build_gallery.py "C:/Users/ZYREX/orca/projects/NO AI/lemo-opuscar" --out "D:/Adila/Video AI/style-gallery"
```

Writes a standalone `index.html` + `posters/`: 99 cards with poster, English and
Chinese names, category filter chips, search, click-to-copy slug. Open the file
directly; no server needed (clipboard copy needs a server or falls back to
showing the slug).

## 4. Render

```sh
cd "$LIB"
node core/render/still.mjs "<project>" 1.0 2.0 3.0        # review JPEGs
node core/render/video.mjs "<project>" --fps 24 --out "<project>/out/video.mp4"
node core/render/readcheck.mjs "<project>"                 # reading-time check
```

Page contract (a page that misses these fails the render): `window.READY = true`,
`window.render(t)` deterministic, `window.DUR`, optional `window.EV`,
`window.TEXTS(t)`. `core/lib.js` is an ES module — load it with
`<script type="module">` + `import * from '/core/lib.js'`; a plain
`<script src>` fails with `Unexpected token 'export'`.

## 5. Voice, music, mix

```sh
.venv/Scripts/python.exe core/tts/tts.py lines.json out_dir            # Kokoro, offline EN
.venv/Scripts/python.exe core/tts/tts_zh.py lines.json out_dir         # edge-tts, online, any language
.venv/Scripts/python.exe core/tts/asr_check.py lines.json out_dir      # Whisper speech check
sh core/render/mux.sh video.mp4 audio.wav out.mp4                      # -14 LUFS, grain
```

`lines.json` = `[{id, text, voice, speed}]`. Indonesian voices via edge-tts:
`id-ID-GadisNeural` (female), `id-ID-ArdiNeural` (male). Kokoro is offline but
English-only; edge-tts needs internet.

## Environment (verified working 2026-11-28)

- Setup status: `packages: core ✓ · voice ✓ · music ✓`.
- Deps installed manually into `.venv/Scripts/python.exe` (Python 3.11.16);
  Kokoro model fetched to `core/tts/` (311 MB + 27 MB).
- ffmpeg 9.1 via winget, symlinked at `~/bin/ffmpeg.exe`. Git Bash here does not
  auto-load `~/.bashrc` and env does not persist between terminal calls — prefix
  ffmpeg commands with `export PATH="$HOME/bin:$PATH"`.
- TTS/Python children cannot see MSYS `/tmp`: pass native `C:/...` paths.
- Known-good smoke test: 4s MP4 (H.264 + AAC, -14 LUFS) rendered and muxed.
