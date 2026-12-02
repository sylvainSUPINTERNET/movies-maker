"""Generate one ElevenLabs voice clip per scene, with word timestamps.

Usage:
    python scripts/elevenlabs_tts.py <scenes.json> <out_dir> [--model MODEL_ID] [--only NAME]

scenes.json: [{"name": "voix-01-accroche", "text": "..."}, ...]
Writes <out_dir>/<name>.mp3 and <out_dir>/<name>.words.json ([{word, start, end}] in seconds).

Reads ELEVENLABS_API_KEY and ELEVENLABS_VOICE_ID from the environment or the repo's .env.
"""

import argparse
import base64
import json
import os
import sys
from pathlib import Path

import httpx

ROOT = Path(__file__).resolve().parent.parent
API = "https://api.elevenlabs.io/v1/text-to-speech/{voice}/with-timestamps"
VOICE_SETTINGS = {"stability": 0.5, "similarity_boost": 0.8}


def load_env() -> None:
    env = ROOT / ".env"
    if not env.exists():
        return
    for line in env.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        os.environ.setdefault(key.strip(), value.strip().strip('"').strip("'"))


def to_words(alignment: dict) -> list[dict]:
    chars = alignment["characters"]
    starts = alignment["character_start_times_seconds"]
    ends = alignment["character_end_times_seconds"]
    words, cur, start, end = [], "", None, None
    for c, s, e in zip(chars, starts, ends):
        if c.isspace():
            if cur:
                words.append({"word": cur, "start": round(start, 3), "end": round(end, 3)})
            cur, start = "", None
            continue
        if start is None:
            start = s
        cur += c
        end = e
    if cur:
        words.append({"word": cur, "start": round(start, 3), "end": round(end, 3)})
    return words


def synth(client: httpx.Client, voice: str, model: str, text: str) -> dict:
    r = client.post(
        API.format(voice=voice),
        params={"output_format": "mp3_44100_128"},
        json={"text": text, "model_id": model, "voice_settings": VOICE_SETTINGS},
    )
    if r.status_code != 200:
        raise RuntimeError(f"{r.status_code}: {r.text[:300]}")
    return r.json()


def main() -> None:
    load_env()
    ap = argparse.ArgumentParser()
    ap.add_argument("scenes")
    ap.add_argument("out_dir")
    ap.add_argument("--model", default="eleven_multilingual_v2")
    ap.add_argument("--only")
    args = ap.parse_args()

    key = os.environ.get("ELEVENLABS_API_KEY")
    voice = os.environ.get("ELEVENLABS_VOICE_ID")
    if not key or not voice:
        sys.exit("ELEVENLABS_API_KEY and ELEVENLABS_VOICE_ID are required")

    scenes = json.loads(Path(args.scenes).read_text(encoding="utf-8"))
    out = Path(args.out_dir)
    out.mkdir(parents=True, exist_ok=True)

    with httpx.Client(headers={"xi-api-key": key}, timeout=120) as client:
        for sc in scenes:
            if args.only and sc["name"] != args.only:
                continue
            data = synth(client, voice, args.model, sc["text"])
            (out / f"{sc['name']}.mp3").write_bytes(base64.b64decode(data["audio_base64"]))
            words = to_words(data["alignment"])
            (out / f"{sc['name']}.words.json").write_text(
                json.dumps(words, ensure_ascii=False, indent=1), encoding="utf-8"
            )
            dur = words[-1]["end"] if words else 0
            print(f"{sc['name']}: {dur:.2f}s, {len(words)} words", flush=True)


if __name__ == "__main__":
    main()
