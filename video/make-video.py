#!/usr/bin/env python3
"""Build the Launch Radar demo video from real DefiLlama data.

Frames are rendered with PIL in the same dark Halloween theme as the
page, then assembled with ffmpeg. This is a data-frames video, not a
screen recording. The board numbers come from the project's own
scoring module (public/score.mjs) run through Node, so the video can
never disagree with the page.

Usage: python3 video/make-video.py
Output: demo-video.mp4 in the project root (1280x720, under a minute).
"""

import json
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
FRAMES_DIR = ROOT / "video" / "frames"
OUT = ROOT / "demo-video.mp4"
W, H = 1280, 720

BG = (10, 8, 18)
BG2 = (21, 11, 36)
PANEL = (23, 16, 42)
LINE = (44, 31, 71)
TEXT = (239, 233, 220)
MUTED = (167, 159, 192)
ORANGE = (255, 122, 60)
AMBER = (255, 179, 92)
GREEN = (95, 214, 138)
RED = (255, 107, 107)
GHOST = (207, 200, 255)

FONT_DIR = "/usr/share/fonts/truetype/dejavu"
BOLD = f"{FONT_DIR}/DejaVuSans-Bold.ttf"
REG = f"{FONT_DIR}/DejaVuSans.ttf"


def font(path, size):
    return ImageFont.truetype(path, size)


def fetch_board():
    """Run the project's scoring module in Node against the live API."""
    js = """
import { rankProtocols, isTokenless } from "./public/score.mjs";
const res = await fetch("https://api.llama.fi/protocols");
const protocols = await res.json();
const nowSec = Math.floor(Date.now() / 1000);
const board = rankProtocols(protocols, nowSec, 10).map(p => ({
  name: p.name, category: p.category, chain: p.chain, tvl: p.tvl,
  change_7d: p.change_7d ?? null, ageDays: p.ageDays, score: p.score
}));
const tokenless = protocols.filter(p => isTokenless(p) && typeof p.tvl === "number" && p.tvl > 0).length;
console.log(JSON.stringify({ total: protocols.length, tokenless, board }));
"""
    out = subprocess.run(
        ["node", "--input-type=module", "-e", js],
        cwd=ROOT, capture_output=True, text=True, check=True,
    )
    return json.loads(out.stdout)


def money(v):
    if v >= 1e9:
        return f"${v/1e9:.2f}B"
    if v >= 1e6:
        return f"${v/1e6:.1f}M"
    if v >= 1e3:
        return f"${v/1e3:.1f}K"
    return f"${v:.0f}"


def base_frame():
    img = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(img)
    # vertical gradient wash
    for y in range(H):
        t = y / H
        c = tuple(int(BG2[i] + (BG[i] - BG2[i]) * t) for i in range(3))
        d.line([(0, y), (W, y)], fill=c)
    # moon
    d.ellipse([W - 190, 46, W - 110, 126], fill=AMBER)
    d.ellipse([W - 172, 66, W - 152, 86], fill=(242, 154, 68))
    d.ellipse([W - 140, 96, W - 126, 110], fill=(242, 154, 68))
    return img, d


def frame_title():
    img, d = base_frame()
    d.text((80, 190), "Launch Radar", font=font(BOLD, 92), fill=ORANGE)
    d.text((82, 300), "Tokenless protocols, ranked by launch signals",
           font=font(REG, 34), fill=GHOST)
    d.text((82, 356), "Free public data from DefiLlama. One dark page. No wallet.",
           font=font(REG, 26), fill=MUTED)
    d.text((82, 560), "Kiroween 2026 · Costume Contest", font=font(BOLD, 28), fill=AMBER)
    return img


def frame_board(board, start, title):
    img, d = base_frame()
    d.text((64, 48), title, font=font(BOLD, 40), fill=ORANGE)
    cols = [("Rank", 64), ("Protocol", 150), ("Chain", 520), ("TVL", 760),
            ("7 day", 900), ("Age", 1010), ("Score", 1120)]
    y = 130
    for label, x in cols:
        d.text((x, y), label.upper(), font=font(BOLD, 17), fill=MUTED)
    d.line([(64, y + 34), (W - 64, y + 34)], fill=LINE, width=2)
    y += 52
    for i, p in enumerate(board[start:start + 5], start=start + 1):
        d.text((64, y), str(i), font=font(BOLD, 24), fill=AMBER)
        d.text((150, y), p["name"][:30], font=font(BOLD, 24), fill=TEXT)
        d.text((150, y + 32), p["category"], font=font(REG, 16), fill=MUTED)
        d.text((520, y), p["chain"][:18], font=font(REG, 22), fill=TEXT)
        d.text((760, y), money(p["tvl"]), font=font(REG, 22), fill=TEXT)
        if p["change_7d"] is None:
            d.text((900, y), "n/a", font=font(REG, 22), fill=MUTED)
        else:
            v = p["change_7d"]
            color = GREEN if v > 0 else RED if v < 0 else MUTED
            sign = "+" if v > 0 else ""
            d.text((900, y), f"{sign}{v:.1f}%", font=font(REG, 22), fill=color)
        age = "unknown" if p["ageDays"] is None else (
            f"{p['ageDays']/365:.1f} yrs" if p["ageDays"] >= 365 else f"{p['ageDays']} days")
        d.text((1010, y), age, font=font(REG, 22), fill=TEXT)
        d.text((1120, y), money(p["score"]), font=font(BOLD, 24), fill=AMBER)
        y += 92
        if i < start + 5:
            d.line([(64, y - 18), (W - 64, y - 18)], fill=(32, 23, 56), width=1)
    return img


def frame_model():
    img, d = base_frame()
    d.text((64, 56), "How the score works", font=font(BOLD, 44), fill=ORANGE)
    d.rounded_rectangle([64, 140, W - 64, 232], radius=14, fill=PANEL, outline=LINE, width=2)
    d.text((92, 168), "score = TVL × category multiple × growth × maturity",
           font=font(BOLD, 30), fill=AMBER)
    lines = [
        ("Category multiple (0.05 to 4)", "Launchpads, derivatives and DEXs weigh most.", "Exchanges and bridges sit at the floor."),
        ("Growth factor", "7 day TVL change, clamped to −50% … +100%, weighted 0.6.", "Missing data counts as flat."),
        ("Maturity factor", "Protocol age, saturating at 1,460 days, lifting 0.55 to 1.00.", "Unknown age counts as brand new."),
        ("Tokenless, strictly", "No token symbol AND no CoinGecko id on DefiLlama.", "One missing field alone is not enough."),
    ]
    y = 280
    for head, l1, l2 in lines:
        d.text((64, y), head, font=font(BOLD, 26), fill=GHOST)
        d.text((64, y + 36), l1, font=font(REG, 21), fill=TEXT)
        d.text((64, y + 64), l2, font=font(REG, 21), fill=MUTED)
        y += 108
    return img


def frame_close(data):
    img, d = base_frame()
    d.text((80, 170), "One page. Live data.", font=font(BOLD, 58), fill=ORANGE)
    d.text((82, 252), f"{data['total']:,} protocols scanned · {data['tokenless']:,} tokenless tracked",
           font=font(REG, 30), fill=GHOST)
    d.text((82, 330), "Deterministic model, written in the spec before the code.",
           font=font(REG, 26), fill=TEXT)
    d.text((82, 372), "Zero dependencies. Runs anywhere Node runs.",
           font=font(REG, 26), fill=TEXT)
    d.rounded_rectangle([80, 440, 760, 516], radius=12, fill=PANEL, outline=LINE, width=2)
    d.text((104, 464), "node src/server.mjs", font=font(BOLD, 28), fill=AMBER)
    d.text((82, 560), "Launch Radar · Kiroween 2026", font=font(BOLD, 26), fill=MUTED)
    return img


def main():
    FRAMES_DIR.mkdir(parents=True, exist_ok=True)
    data = fetch_board()
    board = data["board"]
    frames = [
        (frame_title(), 5),
        (frame_board(board, 0, "The board, live from DefiLlama"), 9),
        (frame_board(board, 5, "Ranks 6 to 10"), 8),
        (frame_model(), 10),
        (frame_close(data), 6),
    ]
    inputs = []
    for i, (img, dur) in enumerate(frames):
        path = FRAMES_DIR / f"frame{i}.png"
        img.save(path)
        inputs += ["-loop", "1", "-t", str(dur), "-i", str(path)]

    # Crossfade chain: offsets accumulate minus the 0.5s fade each time.
    fade = 0.5
    filters = []
    offset = 0.0
    prev = "0:v"
    total = frames[0][1]
    for i in range(1, len(frames)):
        offset = total - fade
        filters.append(
            f"[{prev}][{i}:v]xfade=transition=fade:duration={fade}:offset={offset:.1f}[v{i}]"
        )
        prev = f"v{i}"
        total += frames[i][1] - fade
    filters.append(f"[{prev}]format=yuv420p[vout]")

    cmd = ["ffmpeg", "-y", *inputs, "-filter_complex", ";".join(filters),
           "-map", "[vout]", "-c:v", "libx264", "-r", "30", "-crf", "20",
           "-movflags", "+faststart", str(OUT)]
    subprocess.run(cmd, check=True, capture_output=True, text=True)
    print(f"Wrote {OUT} ({OUT.stat().st_size:,} bytes, about {total:.0f} seconds)")
    print("Board top 3:", " | ".join(p["name"] for p in board[:3]))


if __name__ == "__main__":
    main()
