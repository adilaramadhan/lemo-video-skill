"""Score + foley for the Horor Nusantara demo.

Everything is synthesised: no samples, no downloads. Runs from the library root:
    .venv/Scripts/python.exe <style>/demo/mix.py <style>/demo

Writes mix.wav (26 s, 48 kHz, stereo) beside the demo's index.html.
"""
import sys
import os
import numpy as np

LIB = r"C:/Users/ZYREX/orca/projects/NO AI/lemo-opuscar"
sys.path.insert(0, os.path.join(LIB, "core", "audio"))
import sfx
from sfx import (SR, bp, lp, hp, noise, brown, norm, creak, thump, step,
                 heartbeat, rumble, add, compress, limit)

DUR = 26.0
N = int(DUR * SR)
rng = np.random.default_rng(2026)

L = np.zeros(N, dtype=np.float32)
R = np.zeros(N, dtype=np.float32)


def put(sig, at, gain=1.0, pan=0.0):
    """Add a mono signal into the stereo bus at time `at` (seconds)."""
    i = int(at * SR)
    if i >= N or i + len(sig) <= 0:
        return
    s = sig[:N - i] if i + len(sig) > N else sig
    gl = gain * (1 - max(0.0, pan) * 0.7)
    gr = gain * (1 + min(0.0, pan) * 0.7)
    L[i:i + len(s)] += (s * gl).astype(np.float32)
    R[i:i + len(s)] += (s * gr).astype(np.float32)


def env_ad(n, attack, decay):
    a = max(1, int(attack * SR))
    d = max(1, int(decay * SR))
    e = np.ones(n, dtype=np.float32)
    a = min(a, n)
    e[:a] = np.linspace(0, 1, a)
    tail = min(d, n)
    e[n - tail:] *= np.linspace(1, 0, tail)
    return e


# ---------------------------------------------------------------- ambience
def night_air(dur):
    """Crickets (high, rhythmic) + a low wind bed. The sound of a Javanese night."""
    n = int(dur * SR)
    t = np.arange(n) / SR

    # wind: brown noise, slow swells
    w = brown(dur)
    w = lp(w, 420)
    swell = 0.55 + 0.45 * np.sin(t * 0.31) * np.sin(t * 0.13 + 1.1)
    w = norm(w * swell, 0.30)

    # crickets: three families of chirps at different rates
    cr = np.zeros(n, dtype=np.float32)
    for f0, rate, amp in ((4200, 11.0, 0.05), (5300, 8.5, 0.04), (3400, 13.5, 0.035)):
        phase = rng.random() * 2 * np.pi
        gate = (np.sin(t * 2 * np.pi * rate + phase) > 0.86).astype(np.float32)
        # short chirp envelope inside each gate burst
        chirp = np.sin(2 * np.pi * f0 * t) * gate
        chirp = bp(chirp, f0 - 700, f0 + 700)
        cr += (chirp * amp).astype(np.float32)

    return norm(w + cr, 0.30)


# ---------------------------------------------------------------- one-shots
def door_creak(dur=1.9, v=1.0):
    """Stick-slip: noise through narrow resonant bands whose centre slides."""
    n = int(dur * SR)
    t = np.arange(n) / SR
    x = noise(dur)
    slide = 380 + 210 * np.sin(t * 1.7) + 90 * t
    out = np.zeros(n, dtype=np.float32)
    for i in range(0, n, 4096):
        seg = x[i:i + 4096]
        if not len(seg):
            continue
        f = slide[min(i, n - 1)]
        out[i:i + len(seg)] += bp(seg, max(120, f * 0.75), min(6000, f * 1.5)).astype(np.float32)
    # stutter: the hinge catches three times
    for k, at in enumerate((0.0, 0.55, 1.15)):
        m = int(at * SR)
        e = np.ones(n - m, dtype=np.float32)
        e[:200] = np.linspace(0, 1, 200)
        out[m:] *= (0.55 + 0.45 * e)
    return norm(out, v)


def curtain_rustle(dur=1.4, v=1.0):
    n = int(dur * SR)
    x = bp(noise(dur), 900, 5200)
    t = np.arange(n) / SR
    e = (0.5 + 0.5 * np.sin(t * 13)) * np.exp(-t * 1.1)
    return norm(x * e, v)


def distant_dog(dur=1.1, v=1.0):
    """A kampung dog, two streets away: band-limited, long reverb-ish tail."""
    n = int(dur * SR)
    t = np.arange(n) / SR
    bark = np.sin(2 * np.pi * (300 - 120 * t) * t) * np.exp(-t * 9)
    bark += 0.4 * np.sin(2 * np.pi * (620 - 200 * t) * t) * np.exp(-t * 12)
    bark = bp(bark + 0.25 * noise(dur), 260, 1800)
    return norm(bark * np.exp(-t * 1.2), v)


def sub_drone(dur, v=1.0):
    """The room tone that turns dread on: two beating sines under 60 Hz."""
    n = int(dur * SR)
    t = np.arange(n) / SR
    d = np.sin(2 * np.pi * 41 * t) + np.sin(2 * np.pi * 43.3 * t)
    d = lp(d, 90)
    e = env_ad(n, 2.5, dur - 2.5 if dur > 3 else 0.5)
    return norm(d * e, v)


def riser(dur=3.0, v=1.0):
    """Tension riser: filtered noise whose band climbs, plus a rising sine."""
    n = int(dur * SR)
    t = np.arange(n) / SR
    x = noise(dur)
    out = np.zeros(n, dtype=np.float32)
    for i in range(0, n, 4096):
        seg = x[i:i + 4096]
        if not len(seg):
            continue
        p = i / n
        lo = 200 + 2600 * p * p
        out[i:i + len(seg)] += bp(seg, lo, min(7000, lo * 2.2)).astype(np.float32)
    sine = np.sin(2 * np.pi * (110 + 150 * (t / dur) ** 2) * t) * 0.25
    e = (t / dur) ** 2.2
    return norm((out + sine) * e, v)


def gong_hit(v=1.0, f=98.0):
    """Small gamelan gong: inharmonic partials with long decay."""
    dur = 5.5
    n = int(dur * SR)
    t = np.arange(n) / SR
    partials = [(1.0, 1.0, 3.4), (2.02, 0.55, 2.3), (2.97, 0.35, 1.7),
                (4.11, 0.22, 1.2), (5.42, 0.14, 0.9), (7.1, 0.08, 0.6)]
    x = np.zeros(n, dtype=np.float32)
    for mult, amp, tau in partials:
        x += (amp * np.sin(2 * np.pi * f * mult * t) * np.exp(-t / tau)).astype(np.float32)
    x += 0.10 * bp(noise(dur), 200, 1400) * np.exp(-t / 0.05).astype(np.float32)
    return norm(x, v)


# ---------------------------------------------------------------- build the mix
print("ambience...")
amb = night_air(DUR)
put(amb, 0, 0.55, 0.0)

# --- 0-9 s: exterior, walking. Footsteps on wet ground, one dog, wind.
print("footsteps + exterior...")
for k in range(11):
    at = 0.9 + k * 0.75
    if at > 8.6:
        break
    put(step(0.55 + 0.2 * rng.random()), at, 0.42, -0.25)
    put(step(0.35), at + 0.02, 0.22, 0.3)     # second foot, quieter, offset

put(distant_dog(1.1, 0.5), 3.1, 0.28, 0.55)
put(distant_dog(1.0, 0.4), 4.4, 0.19, 0.5)
put(sub_drone(9.0, 0.55), 0.5, 0.30, 0.0)

# the window's lamp buzz, faint, arrives as the house does
buzz = bp(noise(9.0), 120, 900) * 0.06
put(buzz, 2.0, 0.35, 0.0)

# --- 9-18 s: interior. Door creak, deeper room tone, heartbeat begins.
print("interior...")
put(sub_drone(9.0, 0.9), 9.0, 0.55, 0.0)
put(door_creak(2.2, 0.75), 9.4, 0.50, -0.15)
put(curtain_rustle(1.4, 0.35), 12.6, 0.28, 0.4)

for k in range(9):
    at = 10.0 + k * 0.98
    if at > 17.5:
        break
    put(step(0.45), at, 0.30, (-1) ** k * 0.15)   # hard floor, inside

# heartbeat, slow at first, faster as the presence lands
hb_times = [13.0, 14.9, 16.4, 17.6, 18.6, 19.3, 19.9, 20.4, 20.85, 21.2, 21.5, 21.75]
for i, at in enumerate(hb_times):
    g = 0.30 + 0.055 * i
    put(heartbeat(min(1.0, g)), at, 0.62, 0.0)

# --- 18-24 s: the presence. Riser, gong, then near-silence.
print("presence...")
put(riser(3.4, 0.75), 17.8, 0.34, 0.0)
put(gong_hit(0.85, 92.0), 21.1, 0.62, 0.0)
put(curtain_rustle(2.0, 0.5), 21.4, 0.26, -0.3)

# a breath that is not yours, panned just off centre
br = bp(noise(2.2), 240, 1500)
bt = np.arange(len(br)) / SR
br = br * np.exp(-((bt - 0.5) ** 2) / 0.10) * 0.5
put(norm(br, 0.30), 22.0, 0.30, 0.35)

# --- 24-26 s: blackout. Everything drops to digital zero, then one thump.
print("blackout...")
cut_from = int(24.0 * SR)
cut_to = int(25.4 * SR)
L[cut_from:cut_to] = 0.0
R[cut_from:cut_to] = 0.0
put(thump(0.95, 46), 25.4, 0.75, 0.0)
put(sub_drone(0.6, 0.7), 25.4, 0.45, 0.0)

# ---------------------------------------------------------------- master
print("master...")
mix = np.stack([L, R], axis=1)
# compress/limit are single-channel: call per channel
for ch in range(mix.shape[1]):
    mix[:, ch] = compress(mix[:, ch], thr=0.30, ratio=3.0, att=0.004, rel=0.10)
for ch in range(mix.shape[1]):
    mix[:, ch] = limit(mix[:, ch], 0.92)

# write 16-bit WAV without soundfile's channel-order surprises
out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.abspath(__file__))
out_path = os.path.join(out_dir, "mix.wav")
import wave
pcm = np.clip(mix, -1.0, 1.0)
pcm16 = (pcm * 32767).astype(np.int16)
with wave.open(out_path, "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(pcm16.tobytes())

peak = float(np.abs(mix).max())
rms = float(np.sqrt((mix ** 2).mean()))
print(f"wrote {out_path}  {DUR:.1f}s  peak={peak:.3f}  rms={rms:.4f}")
