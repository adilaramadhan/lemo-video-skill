# Horor Nusantara — demo film notes

One example among many. Don't reuse its story, arc, shots, props or timings.

## Story

*Rumah Nomor Tiga.* A walk toward a kampung house at night — one window lit,
fog on the ground, banyan trees at both frame edges. The walker reaches the
house; the scene becomes the corridor inside; the door at the far end is ajar.
A pale figure fades in at the door. The window light dies. Blackout: "ia masih
di sana".

## Shots

| t | What |
|---|---|
| 0-9 | Exterior walk: sky, house (window lit, flickering), two banyans, power lines, fog thickening, title at 0-5.4 s |
| 9-18 | Interior corridor, one-point perspective, continuous push; door swings ajar (creak at 9.4 s); heartbeat from 13 s |
| 18-24 | The figure fades in at the doorway (8.2-9.6 s into the beat); riser 17.8 s; gong 21.1 s; breath off-centre 22.0 s |
| 24-26 | Digital-zero silence, thump at 25.4 s, one line in the dark |

## Palette (this demo only)

Sky `#04070a→#101a1e`; silhouettes `#030607/#020405`; window `#f5b865`; fog
`rgba(152,172,178, 0.10-0.22)`; figure `#c9cfc9→#7e8783`; hair `#05070a`.

## Score structure (mix.py)

- Ambience bed for the full 26 s: crickets ×3 families, wind swells, lamp buzz from 2 s.
- Exterior: 11 footsteps (alternating pan), sub drone from 0.5 s, distant dog 3.1/4.4 s.
- Interior: door creak 9.4 s, curtain rustle 12.6 s, hard-floor steps, heartbeat
  accelerating 13.0→21.75 s, sub drone deeper from 9 s.
- Presence: riser 17.8 s, gong 21.1 s, rustle, breath 22.0 s.
- Blackout: digital zero 24.0-25.4 s, thump + sub on return.
- Master: per-channel compress (thr 0.30, ratio 3.0) then look-ahead limit 0.92.

## Build

From the library root:

```sh
node core/render/still.mjs "C:/Users/ZYREX/lemo-my-styles/horor-nusantara/demo" 4 11 20 --size 1080x1920
node core/render/video.mjs "C:/Users/ZYREX/lemo-my-styles/horor-nusantara/demo" --fps 24 --workers 4 --size 1080x1920 --out ".../demo/out/video.mp4"
.venv/Scripts/python.exe "C:/Users/ZYREX/lemo-my-styles/horor-nusantara/demo/mix.py" "C:/Users/ZYREX/lemo-my-styles/horor-nusantara/demo"
sh core/render/mux.sh ".../demo/out/video.mp4" ".../demo/mix.wav" ".../demo/out/horor-nusantara-draft.mp4"
```

| File | Draws |
|---|---|
| `demo/engine.js` | every visual: sky, house, banyan, powerLine, fog, lamp, corridor, figure, post (grain+vignette), blackout, handheld camera, noise helpers |
| `demo/index.html` | timeline T, fearAt, window.render(t), TEXTS, subtitles, title |
| `demo/mix.py` | all sound: ambience, foley, drones, gong, heartbeat, master |

No external assets: fonts are system Georgia, every sound is synthesised in code.
