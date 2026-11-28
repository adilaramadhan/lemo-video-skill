# Horor Nusantara — Style Prompt

> Indonesian horror in vertical frame (1080x1920): night in a kampung, rendered as deep dark with one warm light. The unseen presence is a pale figure far away, moving slowly, never chasing.
> References (grammar only): Indonesian horror cinema (Pengabdi Setian, Danur) for pacing — dread built slowly, the figure shown late and briefly; kampung night textures (fog, banyan, tungsten bulb). Everything on screen is original: never name real films, brands or persons inside a film.

## 1. Essence, and what it is not

- **One vertical frame, deep dark, one warm light.** 1080x1920. Night is near-black with blue-green cast; the only warmth is a tungsten bulb or a lit window.
- **The viewer walks.** Handheld first-person camera, continuous. Breath, gait, and tremor that grows with fear carry the tension.
- **The presence is patient.** A pale silhouette (dress, hair over the face) standing far, fading in over seconds, never approaching fast. No jump scares, no gore.
- **Dread from sound**: crickets, wind, a door creak, a gong. Silence before the reveal.

Not found-footage (no OSD, no tape damage), not Liminal Found Footage (spaces are inhabited, textured, local — not fluorescent emptiness), not a monster film (the figure never closes distance quickly).

## 2. Materials & rendering

- Canvas 2D layers, procedural, world-anchored: sky gradient → house/trees/pole → fog bands → figure → grain+vignette post.
- **Darkness is layered**, never flat: sky `#04070a`→`#101a1e`, silhouettes 2-3 shades darker (`#030607`, `#020405`), fog as horizontal drifting bands `rgba(152,172,178,a)`.
- **One warm light** per scene: radial gradient `#f5b865` (window) or bulb core `#ffe8be`, with bleed gradient. Drives flicker `0.72 + 0.28*vnoise(t*9)`.
- **Handheld camera** = `handheld(t, fear)`: gait ~1.35 Hz, sway 0.675 Hz, breath 0.27 Hz, tremor amplitude scales with fear curve.
- **Grain**: tiled 256px noise, `overlay`, alpha 0.075-0.105, shifted per frame via `mulberry32(floor(t*24))`.
- **Vignette** radial `rgba(0,0,0,0.72)` at edges; intensity grows with fear.
- Fog bands drift independently (`sin(t*0.12..0.22 + i*1.7) * 120px`), low fog eats ground lines.
- Banyan: trunk + 5 buttress roots + 6 branches + 26 canopy blobs + 14 hanging aerial roots (sway `sin(t*0.5+i)*6`). Silhouette mass, no internal detail.
- Power pole: 3 sagging wires per span (quadratic, sag 60px) — the Indonesia signature.
- Figure: pale dress gradient `#c9cfc9→#7e8783`, narrow shoulders wide hem, hair as black mass `#05070a` covering head and face down past shoulders. Skirt lifts with `sin(t*0.9)*4`. Alpha flickers ±14% at 5.5 Hz when fully visible.

## 3. Colour logic

- Near-black ground with **blue-green cast** (`#04070a`, `#0a1216`, `#101a1e`).
- **Exactly one warm hue**: tungsten amber (`#f5b865`, `#ffe8be`). It marks human presence — a lit window, a bulb.
- Figure pale grey-green (`#c9cfc9→#7e8783`): readable but cold, wrong against the warm light.
- Fog and stars: desaturated cool grey, never blue-bright.
- Never a second saturated hue. Never red text, never a red wash.

## 4. Type & subtitles

- Serif light (Georgia 300 or Cormorant), 30-64 px, pale green-grey `#b9c4bd`, no box.
- Subtitles at y≈88% of frame, centred, ≤ 44 chars, hold ≥ max(1.8 s, speech + 0.6 s).
- Title fades in over 1 s, out over 0.8 s, in the lower third.
- Marked `pass: true` when the viewer isn't meant to read in full (title passing).

## 5. Motion quality

- 24 fps continuous. Nothing steps.
- Handheld always: gait, sway, breath, tremor — tremor × fear, frozen only at held breath.
- The figure fades in over 1.2-1.4 s (`seg(t, a, b)` smoothstep), never pops.
- Fog drifts continuously; aerial roots sway ±6 px.
- The figure never walks toward camera in this style's grammar; it is *there*, or was never there.
- Cuts only at blackouts.

## 6. Camera grammar

| Move | What it expresses | Can serve |
|---|---|---|
| Walking POV toward a lit window | The pull of home, of the wrong | approach; a warning ignored |
| Slow push down a corridor | Inevitability | the ajar door; the end of the hall |
| Locked frame, nothing moves | Waiting | reading time; the moment before |
| Glance to the frame edge | Something at the periphery | the tree; the thing beside the road |
| Slow tilt up a silhouette | Scale of what waits | the banyan; the figure |
| Backing away while filming | Retreat | leaving a room; breaking a rule |
| Blackout cut | Loss of sight | the reveal passed; the ending |

Framing: the subject fills 8-35% of frame height — close enough to see, too far to reach. Text in the lower third. Transitions: fades through dark, never a wipe or a generic dissolve.

## 7. Sound palette

- **Night ambience bed**: crickets (3 families, 3.4-5.3 kHz, gated chirps at 8.5-13.5 Hz), low wind (brown noise lp 420 Hz, slow swells), faint lamp buzz (bp 120-900 Hz).
- **Foley**: wet-ground footsteps (low thud + squelch), stick-slip door creak (slide 380-590 Hz, stutter), curtain rustle (bp 900-5200 Hz), a distant kampung dog (bp 260-1800, decaying).
- **Dread instruments**: sub drone (41 + 43.3 Hz beating sines, lp 90), filtered-noise riser (band climbs 200→2800 Hz), small gamelan gong (92 Hz, inharmonic partials, 3.4 s decay).
- **Heartbeat**: follows fear, accelerates 13.0→21.75 s.
- **Silence is the tool**: full digital zero for ≥ 1 s before the reveal, cut into the master. One thump on return.
- **Breath that is not yours**: band-passed noise panned 0.35 off-centre, once.
- **Mix**: ambience −8 dB under foley; −14 LUFS master; no added grain in mux (grain lives in the picture).
- **Voice (narrator, optional)**: edge-tts `id-ID-GadisNeural`/`id-ID-ArdiNeural`, calm, few lines, ducked −8 dB; verify each line with ASR.

## 8. Native moves

- **The lit window goes dark.** The only warm light dies as the figure appears. *Fits content like:* a house that notices you; someone leaving a room as you arrive; a lamp failing at the wrong moment.
- **The doorway swap.** The camera pushes toward an ajar door; when the light dies the figure is in it. *Fits content like:* arriving home; the room that changed; the story someone told you.
- **Fog eats the ground.** Low fog covers the path; the figure is waist-deep in it. *Fits content like:* the rice field at 3 a.m.; the shortcut that isn't; the grave you pass.
- **The banyan at the frame edge.** Aerial roots sway; a pale shape hangs where the canopy is darkest. *Fits content like:* the tree everyone avoids; the crossroads; the thing the kids dare each other about.
- **Heartbeat pacing.** Sound tempo follows fear, not the picture's cut rate. *Fits content like:* hiding; waiting for footsteps to pass; the held breath.
- **Blackout with a line.** The frame cuts to black; one short line of text or a voice line lands in it. *Fits content like:* the final warning; the missing time; "ia masih di sana".

## 9. Pitfalls of the medium

- Flat black background reads as a letterbox, not a night → layer 3 shades of dark + fog bands + stars barely there.
- The figure too bright reads as a sticker → pale grey-green only, alpha ≤ 0.95, flicker ±14%.
- The figure too dark disappears on the fog → place it against the doorway light or the darker sky band.
- Handheld without fear scaling reads as generic shake → tremor amplitude × fear curve; freeze at held breath.
- Crickets mixed loud become "spa ambience" → gates < 14% duty, amp ≤ 0.05 each, total bed ≤ 0.30.
- The doorway spill brightens the whole floor → spill gradient ends 300 px from the door.
- Grain as a static overlay reads as dirt → shift the tile per frame via `mulberry32(floor(t*24))`.
- A red accent reads as gory, not dread → warm is amber only; red stays out of the palette.

## 10. Engine

In the style folder `demo/`: `engine.js` (all drawing: `sky`, `house`, `banyan`, `powerLine`, `fog`, `lamp`, `corridor`, `figure`, `post`, `blackout`, `handheld(t, fear)`, `vnoise`, `mulberry32`), `index.html` (timeline `T`, `fearAt`, `window.render`, `TEXTS`), `mix.py` (score + foley build, writes `mix.wav`). File map: DEMO.md.

Minimal example not in the demo: a rice-field path at 2 a.m., the camera walking, one palm tree at the right edge, fog to the knees, a pale figure standing 40 m ahead beside a lone gravestone, window-glow from a distant warung; the figure fades out over 2 s while the camera keeps walking.

## 11. Variation space

The agent decides the location (kampung house, corridor, rice field, graveyard, market at night, school), the figure (kuntilanak-dress, pocong-shroud hopping at distance, a still shape), the story structure, the opening, the ending, the camera path, the fear curve, which native moves to spend, and the length (20-60 s typical).

- **Structures**: one walk toward a lit window that goes dark; a corridor push that ends in the figure; three locations, each with one change, the same figure in the third.
- **Openings**: mid-walk (footsteps already going); a title over black, then the first step; the window already lit, no camera move for 2 s.
- **Endings**: blackout with one line; the camera keeps walking and the figure never returns; the figure fades out and the window relights.
