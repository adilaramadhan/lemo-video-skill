// Horor Nusantara — world drawing for a vertical (1080x1920) night scene.
// Deterministic: every function takes t and a seed, never frame state.

export const W = 1080, H = 1920;

export function mulberry32(a) {
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const ss = (t) => t * t * (3 - 2 * t);
export const seg = (t, a, b) => clamp((t - a) / (b - a));

// Smooth deterministic 1D value noise in [-1, 1].
export function vnoise(x, seed = 1) {
  const i = Math.floor(x), f = x - i;
  const h = (n) => { const s = Math.sin(n * 127.1 + seed * 311.7) * 43758.5453; return (s - Math.floor(s)) * 2 - 1; };
  return lerp(h(i), h(i + 1), ss(f));
}

// ---------------------------------------------------------------- handheld POV
// Walking gait + breath + tremor that grows with fear. Returns a camera transform.
export function handheld(t, fear = 0) {
  const gait = Math.sin(t * Math.PI * 2 * 1.35) * 5;              // ~81 steps/min
  const sway = Math.sin(t * Math.PI * 2 * 0.675 + 1.2) * 7;
  const breath = Math.sin(t * Math.PI * 2 * 0.27) * 4;
  const tremor = vnoise(t * 3.1, 7) * 6 * fear + vnoise(t * 7.7, 9) * 2.5 * fear;
  const dy = gait * 0.6 + breath + tremor * 0.5;
  const dx = sway + vnoise(t * 1.3, 3) * 4 + tremor;
  const roll = (vnoise(t * 0.9, 5) * 0.006 + Math.sin(t * 1.1) * 0.003) * (1 + fear * 2);
  return { dx, dy, roll };
}

// ---------------------------------------------------------------------- layers
const SKY_TOP = '#04070a', SKY_BOT = '#101a1e';

export function sky(g, t) {
  const gr = g.createLinearGradient(0, 0, 0, H * 0.75);
  gr.addColorStop(0, SKY_TOP);
  gr.addColorStop(0.55, '#0a1216');
  gr.addColorStop(1, SKY_BOT);
  g.fillStyle = gr; g.fillRect(0, 0, W, H);

  // three faint stars, barely there: the sky is not the subject
  g.fillStyle = 'rgba(190,205,215,0.30)';
  const st = [[180, 210], [760, 150], [430, 320]];
  st.forEach(([x, y], i) => {
    const tw = 0.55 + 0.45 * Math.sin(t * 1.7 + i * 2.1);
    g.globalAlpha = 0.22 * tw;
    g.beginPath(); g.arc(x, y, 1.9, 0, 7); g.fill();
  });
  g.globalAlpha = 1;
}

// A kampung house: tiled roof, one lit window. Backlit amber is the only warmth.
export function house(g, x, baseY, w, h, lit, t) {
  g.fillStyle = '#05090b';
  g.fillRect(x - w / 2, baseY - h, w, h);                     // walls
  // roof: two slopes with a small overhang
  g.beginPath();
  g.moveTo(x - w / 2 - 26, baseY - h);
  g.lineTo(x, baseY - h - h * 0.42);
  g.lineTo(x + w / 2 + 26, baseY - h);
  g.closePath(); g.fill();

  if (lit > 0.001) {
    const ww = w * 0.30, wh = h * 0.26;
    const wx = x - w * 0.10, wy = baseY - h * 0.66;
    g.save();
    g.globalAlpha = lit;
    g.fillStyle = '#f5b865';
    g.fillRect(wx, wy, ww, wh);
    // a warm bleed around the opening, not a lens flare
    const gl = g.createRadialGradient(wx + ww / 2, wy + wh / 2, 2, wx + ww / 2, wy + wh / 2, ww * 2.4);
    gl.addColorStop(0, 'rgba(245,184,101,0.34)');
    gl.addColorStop(1, 'rgba(245,184,101,0)');
    g.fillStyle = gl;
    g.fillRect(wx - ww * 2, wy - ww * 2, ww * 5, wh + ww * 4);
    g.restore();
  }
}

// Banyan: the tree that owns the frame edge. Trunk + a few bark ribs + heavy canopy.
export function banyan(g, x, baseY, scale, t, seed = 3) {
  const rnd = mulberry32(seed);
  const h = 1250 * scale;
  g.fillStyle = '#030607';

  // trunk, tapering
  g.beginPath();
  g.moveTo(x - 62 * scale, baseY);
  g.quadraticCurveTo(x - 40 * scale, baseY - h * 0.45, x - 26 * scale, baseY - h * 0.72);
  g.lineTo(x + 30 * scale, baseY - h * 0.72);
  g.quadraticCurveTo(x + 46 * scale, baseY - h * 0.42, x + 70 * scale, baseY);
  g.closePath(); g.fill();

  // buttress roots
  for (let i = 0; i < 5; i++) {
    const rx = x + (rnd() - 0.5) * 120 * scale;
    const rw = (12 + rnd() * 18) * scale;
    g.beginPath();
    g.moveTo(rx - rw, baseY);
    g.quadraticCurveTo(rx - rw * 0.3, baseY - 120 * scale, x + (rnd() - .5) * 30 * scale, baseY - 260 * scale);
    g.lineTo(x + (rnd() - .5) * 30 * scale, baseY - 200 * scale);
    g.quadraticCurveTo(rx + rw * 0.4, baseY - 90 * scale, rx + rw, baseY);
    g.closePath(); g.fill();
  }

  // branches
  g.strokeStyle = '#030607';
  g.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    const a = -Math.PI / 2 + (rnd() - 0.5) * 1.5;
    const len = h * (0.16 + rnd() * 0.16);
    g.lineWidth = (16 + rnd() * 12) * scale;
    g.beginPath();
    g.moveTo(x, baseY - h * (0.60 + rnd() * 0.14));
    g.quadraticCurveTo(
      x + Math.cos(a) * len * 0.6, baseY - h * 0.74 + Math.sin(a) * len * 0.4,
      x + Math.cos(a) * len, baseY - h * 0.80 + Math.sin(a) * len * 0.6);
    g.stroke();
  }

  // canopy: overlapping soft blobs, kept as one mass so it reads as a silhouette
  g.fillStyle = '#020405';
  for (let i = 0; i < 26; i++) {
    const cx = x + (rnd() - 0.5) * 620 * scale;
    const cy = baseY - h * (0.68 + rnd() * 0.30);
    const r = (90 + rnd() * 130) * scale;
    g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill();
  }
  // hanging aerial roots, the detail that says "banyan"
  g.strokeStyle = 'rgba(6,10,11,0.85)';
  for (let i = 0; i < 14; i++) {
    const rx = x + (rnd() - 0.5) * 460 * scale;
    const top = baseY - h * (0.62 + rnd() * 0.2);
    const bottom = top + (140 + rnd() * 320) * scale;
    const bend = Math.sin(t * 0.5 + i) * 6;
    g.lineWidth = (1.6 + rnd() * 2.2) * scale;
    g.beginPath();
    g.moveTo(rx, top);
    g.quadraticCurveTo(rx + bend, (top + bottom) / 2, rx + bend * 0.4, bottom);
    g.stroke();
  }
}

// Power pole with sagging wires: the kampung signature that says Indonesia.
export function powerLine(g, xs, y, sag) {
  g.strokeStyle = '#04080a';
  g.lineWidth = 9;
  xs.forEach(x => { g.beginPath(); g.moveTo(x, y + 420); g.lineTo(x, y); g.stroke(); });
  g.lineWidth = 2.2;
  g.strokeStyle = 'rgba(7,12,14,0.95)';
  for (let i = 0; i < xs.length - 1; i++) {
    for (let k = 0; k < 3; k++) {
      const oy = k * 16;
      g.beginPath();
      g.moveTo(xs[i], y + oy);
      g.quadraticCurveTo((xs[i] + xs[i + 1]) / 2, y + oy + sag, xs[i + 1], y + oy);
      g.stroke();
    }
  }
}

// Fog: horizontal bands drifting at different speeds. Low fog eats the ground line.
export function fog(g, t, density, yBase = 1240, bands = 9, seed = 11) {
  for (let i = 0; i < bands; i++) {
    const rnd = mulberry32(seed + i * 17);
    const y = yBase - i * 46 + rnd() * 30;
    const h = 120 + rnd() * 200;
    const drift = Math.sin(t * (0.12 + rnd() * 0.1) + i * 1.7) * 120;
    const a = (0.10 + rnd() * 0.12) * density * (1 - i / bands * 0.55);
    const gr = g.createLinearGradient(0, y - h / 2, 0, y + h / 2);
    gr.addColorStop(0, 'rgba(150,170,175,0)');
    gr.addColorStop(0.5, `rgba(152,172,178,${a})`);
    gr.addColorStop(1, 'rgba(150,170,175,0)');
    g.fillStyle = gr;
    g.fillRect(-200 + drift, y - h / 2, W + 400, h);
  }
}

// A single practical lamp (the flickering bulb). Amber is the only warm light.
export function lamp(g, x, y, intensity, t, seed = 21) {
  if (intensity <= 0.001) return;
  const flick = 0.72 + 0.28 * vnoise(t * 9, seed);
  const I = intensity * flick;

  g.save();
  g.globalCompositeOperation = 'lighter';
  const gr = g.createRadialGradient(x, y, 2, x, y, 460);
  gr.addColorStop(0, `rgba(255,196,120,${0.50 * I})`);
  gr.addColorStop(0.25, `rgba(240,170,95,${0.18 * I})`);
  gr.addColorStop(1, 'rgba(240,170,95,0)');
  g.fillStyle = gr;
  g.beginPath(); g.arc(x, y, 460, 0, 7); g.fill();
  g.restore();

  // bulb core
  g.fillStyle = `rgba(255,232,190,${0.9 * I})`;
  g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill();
}

// Interior corridor, one-point perspective, vertical frame. Door at the far end.
export function corridor(g, t, push, doorLit, doorOpen) {
  const vx = W * 0.5, vy = H * 0.46 + push * 40;      // vanishing point drifts as we walk
  const s = 1 + push * 0.55;                           // push-in scale
  const dw = 300 / s, dh = 430 / s;                    // doorway size at far end

  g.fillStyle = '#04070a'; g.fillRect(0, 0, W, H);

  // floor with perspective tile lines
  const fl = g.createLinearGradient(0, H * 0.62, 0, H);
  fl.addColorStop(0, '#0d1417'); fl.addColorStop(1, '#030506');
  g.fillStyle = fl; g.fillRect(0, H * 0.62, W, H * 0.38);
  g.strokeStyle = 'rgba(120,135,135,0.10)';
  g.lineWidth = 2;
  for (let i = 1; i <= 5; i++) {                       // horizontal tile seams
    const yy = H * 0.62 + Math.pow(i / 5, 2.1) * H * 0.38;
    g.beginPath(); g.moveTo(0, yy); g.lineTo(W, yy); g.stroke();
  }
  for (let i = -4; i <= 4; i++) {                      // converging seams
    g.beginPath();
    g.moveTo(W / 2 + i * 210, H);
    g.lineTo(vx + i * 26, vy + dh / 2);
    g.stroke();
  }

  // walls: two trapezoids converging toward the vanishing point
  g.fillStyle = '#070c0f';
  g.beginPath();                                       // left wall
  g.moveTo(0, 0); g.lineTo(vx - dw / 2, vy - dh / 2); g.lineTo(vx - dw / 2, vy + dh / 2); g.lineTo(0, H);
  g.closePath(); g.fill();
  g.fillStyle = '#060a0d';
  g.beginPath();                                       // right wall
  g.moveTo(W, 0); g.lineTo(vx + dw / 2, vy - dh / 2); g.lineTo(vx + dw / 2, vy + dh / 2); g.lineTo(W, H);
  g.closePath(); g.fill();
  g.fillStyle = '#030608';
  g.beginPath();                                       // ceiling
  g.moveTo(0, 0); g.lineTo(W, 0); g.lineTo(vx + dw / 2, vy - dh / 2); g.lineTo(vx - dw / 2, vy - dh / 2);
  g.closePath(); g.fill();

  // the doorway: bright enough to be the only thing you look at
  if (doorLit > 0.001) {
    g.save();
    g.globalAlpha = doorLit;
    const dt = g.createLinearGradient(0, vy - dh / 2, 0, vy + dh / 2);
    dt.addColorStop(0, '#20262a'); dt.addColorStop(1, '#12181b');
    g.fillStyle = dt;
    g.fillRect(vx - dw / 2, vy - dh / 2, dw, dh);

    // spill on the floor in front of the door
    const sp = g.createLinearGradient(vx, vy + dh / 2, vx, vy + dh / 2 + 260);
    sp.addColorStop(0, 'rgba(190,200,200,0.13)');
    sp.addColorStop(1, 'rgba(190,200,200,0)');
    g.fillStyle = sp;
    g.beginPath();
    g.moveTo(vx - dw / 2, vy + dh / 2); g.lineTo(vx + dw / 2, vy + dh / 2);
    g.lineTo(vx + dw * 1.15, vy + dh / 2 + 300); g.lineTo(vx - dw * 1.15, vy + dh / 2 + 300);
    g.closePath(); g.fill();
    g.restore();
  }

  // door leaf, ajar: a dark slab hinged on the left, swinging with doorOpen
  const ang = doorOpen * 0.9;
  g.save();
  g.translate(vx - dw / 2, vy + dh / 2);
  g.transform(1, 0, Math.sin(ang) * 0.55, 1, 0, 0);
  g.fillStyle = '#0a0f12';
  g.fillRect(0, -dh, dw * 0.96, dh);
  g.strokeStyle = 'rgba(120,130,130,0.16)'; g.lineWidth = 2;
  g.strokeRect(4, -dh + 4, dw * 0.96 - 8, dh - 8);
  g.restore();

  // wall wood grain hints (kampung interior, not an office)
  g.strokeStyle = 'rgba(90,80,60,0.10)';
  g.lineWidth = 2;
  for (let k = 0; k < 7; k++) {
    const yy = 120 + k * 240;
    g.beginPath(); g.moveTo(0, yy); g.lineTo(vx - dw / 2, vy - dh / 2 + k * 22); g.stroke();
    g.beginPath(); g.moveTo(W, yy); g.lineTo(vx + dw / 2, vy - dh / 2 + k * 22); g.stroke();
  }

  // door frame edge, thin light line
  g.strokeStyle = `rgba(190,200,195,${0.22 * doorLit})`;
  g.lineWidth = 4;
  g.strokeRect(vx - dw / 2, vy - dh / 2, dw, dh);
  return { vx, vy, dw, dh };
}

// The figure. Pale dress on black — that is the whole trick. Hair covers the face.
export function figure(g, x, baseY, h, alpha, sway, t, flutter = 1) {
  if (alpha <= 0.001) return;
  const w = h * 0.34;
  const skirtLift = Math.sin(t * 0.9) * 4 * flutter;
  g.save();
  g.globalAlpha = alpha;
  g.translate(x + sway, baseY);

  // dress: narrow shoulders, wide hem, uneven, slight S-curve
  const dress = g.createLinearGradient(0, -h, 0, 0);
  dress.addColorStop(0, '#d6dcd5');
  dress.addColorStop(0.45, '#b8c0ba');
  dress.addColorStop(1, '#8a948e');
  g.fillStyle = dress;
  g.beginPath();
  g.moveTo(-w * 0.26, -h * 0.80);                     // left shoulder
  g.quadraticCurveTo(-w * 0.50, -h * 0.55, -w * 0.52, -h * 0.12 + skirtLift);
  g.quadraticCurveTo(-w * 0.22, -h * 0.02, 0, 0);      // hem, sagging centre
  g.quadraticCurveTo(w * 0.26, -h * 0.03, w * 0.52, -h * 0.12 - skirtLift);
  g.quadraticCurveTo(w * 0.50, -h * 0.55, w * 0.26, -h * 0.80);
  g.closePath(); g.fill();

  // arms hanging, pale hands visible below sleeve ends
  g.strokeStyle = '#c2c9c3'; g.lineWidth = h * 0.05; g.lineCap = 'round';
  [-1, 1].forEach(sd => {
    g.beginPath();
    g.moveTo(sd * w * 0.24, -h * 0.76);
    g.quadraticCurveTo(sd * w * 0.44, -h * 0.54, sd * w * 0.36, -h * 0.32);
    g.stroke();
    // hand: small pale oval
    g.fillStyle = '#cdd3cc';
    g.beginPath();
    g.ellipse(sd * w * 0.37, -h * 0.28, h * 0.028, h * 0.045, 0, 0, 7);
    g.fill();
  });

  // head: pale oval, mostly hidden but gives the silhouette a skull
  g.fillStyle = '#c9cfc9';
  g.beginPath();
  g.ellipse(0, -h * 0.88, w * 0.17, h * 0.075, 0, 0, 7);
  g.fill();

  // hair: long black mass over head and face, past the shoulders, with flow
  const hairSway = Math.sin(t * 0.6) * 5 * flutter;
  g.fillStyle = '#04060a';
  g.beginPath();
  g.moveTo(-w * 0.30, -h * 0.84);
  g.quadraticCurveTo(-w * 0.40, -h * 1.04, 0, -h * 1.05);
  g.quadraticCurveTo(w * 0.40, -h * 1.04, w * 0.30, -h * 0.84);
  // right side falls past shoulder
  g.quadraticCurveTo(w * 0.38 + hairSway * 0.3, -h * 0.58, w * 0.24 + hairSway * 0.5, -h * 0.36);
  g.quadraticCurveTo(w * 0.12, -h * 0.42, 0, -h * 0.40);
  g.quadraticCurveTo(-w * 0.12, -h * 0.42, -w * 0.24 + hairSway * 0.5, -h * 0.36);
  g.quadraticCurveTo(-w * 0.38 + hairSway * 0.3, -h * 0.58, -w * 0.30, -h * 0.84);
  g.closePath(); g.fill();

  // rim light on the dress from behind (doorway glow) so it separates from dark
  g.save();
  g.globalCompositeOperation = 'lighter';
  const rim = g.createLinearGradient(-w * 0.5, 0, w * 0.5, 0);
  rim.addColorStop(0, 'rgba(200,210,205,0.14)');
  rim.addColorStop(0.5, 'rgba(200,210,205,0)');
  rim.addColorStop(1, 'rgba(200,210,205,0.14)');
  g.fillStyle = rim;
  g.beginPath();
  g.moveTo(-w * 0.26, -h * 0.80);
  g.quadraticCurveTo(-w * 0.50, -h * 0.55, -w * 0.52, -h * 0.12 + skirtLift);
  g.quadraticCurveTo(0, -h * 0.02, w * 0.52, -h * 0.12 - skirtLift);
  g.quadraticCurveTo(w * 0.50, -h * 0.55, w * 0.26, -h * 0.80);
  g.closePath(); g.fill();
  g.restore();

  g.restore();
}

// ------------------------------------------------------------------- post
let _grain = null;
export function grainTile() {
  if (_grain) return _grain;
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const gg = c.getContext('2d');
  const img = gg.createImageData(256, 256);
  const r = mulberry32(1234);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 96 + (r() - 0.5) * 150;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  gg.putImageData(img, 0, 0);
  _grain = c;
  return c;
}

export function post(g, t, amount = 0.075, vig = 0.72) {
  // grain: a tile shifted per frame, so it moves like film, not like a sticker
  const r = mulberry32(Math.floor(t * 24) + 77);
  const tile = grainTile();
  g.save();
  g.globalAlpha = amount;
  g.globalCompositeOperation = 'overlay';
  const ox = -Math.floor(r() * 256), oy = -Math.floor(r() * 256);
  const pat = g.createPattern(tile, 'repeat');
  g.translate(ox, oy);
  g.fillStyle = pat;
  g.fillRect(0, 0, W + 256, H + 256);
  g.restore();

  // vignette: the dark closes in at the edges, it is not decoration
  const gr = g.createRadialGradient(W / 2, H * 0.48, H * 0.16, W / 2, H * 0.48, H * 0.78);
  gr.addColorStop(0, 'rgba(0,0,0,0)');
  gr.addColorStop(0.62, `rgba(0,0,0,${vig * 0.28})`);
  gr.addColorStop(1, `rgba(0,0,0,${vig})`);
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
}

export function blackout(g, a) {
  if (a <= 0.001) return;
  g.fillStyle = `rgba(0,0,0,${clamp(a)})`;
  g.fillRect(0, 0, W, H);
}
