"""Speaks A.E.G.I.S.'s Spanish lines in its English voice, cloned with Chatterbox
Multilingual from reference/aegis-en.flac (the English Piper voice, dry).

Runs in its own venv (.venv-clone): Chatterbox pins torch and numpy versions that
Piper's venv cannot share. It only writes dry takes to cloned/es/<take>.wav;
generate.py picks them up and shapes them like the English clips.

  .venv-clone/Scripts/python clone.py              render the Spanish lines that changed
  .venv-clone/Scripts/python clone.py --redo K…    new take for these line keys (another seed)

Each take is named after everything that shapes it (text, reference, settings,
seed), so changing any of them renders it again and nothing else.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import sys
import time
from pathlib import Path

HERE = Path(__file__).resolve().parent
LINES = HERE / "lines.json"
REFERENCE = HERE / "reference" / "aegis-en.flac"
OUT = HERE / "cloned" / "es"
SEEDS = HERE / "cloned" / "seeds.json"

# cfg_weight 0 keeps the English timbre while dropping its accent; chosen by ear
# against 0.5 (the default), which carried more of the English accent into Spanish.
CLONE = {"model": "chatterbox-multilingual", "language_id": "es", "cfg_weight": 0.0, "exaggeration": 0.5, "temperature": 0.8}


def reference_hash() -> str:
    return hashlib.sha1(REFERENCE.read_bytes()).hexdigest()[:12]


def take_name(say: str, seed: int) -> str:
    recipe = json.dumps([say, reference_hash(), CLONE, seed], sort_keys=True, ensure_ascii=False)
    return hashlib.sha1(recipe.encode()).hexdigest()[:12]


def seeds() -> dict[str, int]:
    return json.loads(SEEDS.read_text(encoding="utf-8")) if SEEDS.exists() else {}


def take_path(line: dict, seed_map: dict[str, int] | None = None) -> Path:
    seed = (seed_map if seed_map is not None else seeds()).get(line["key"], 0)
    return OUT / f"{take_name(line['say'], seed)}.wav"


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--redo", nargs="+", metavar="KEY", default=[])
    args = parser.parse_args()

    lines = [l for l in json.loads(LINES.read_text(encoding="utf-8")) if l["lang"] == "es"]
    seed_map = seeds()
    for key in args.redo:
        seed_map[key] = seed_map.get(key, 0) + 1
    SEEDS.parent.mkdir(parents=True, exist_ok=True)
    SEEDS.write_text(json.dumps(dict(sorted(seed_map.items())), indent=1) + "\n", encoding="utf-8")

    todo = [l for l in lines if not take_path(l, seed_map).exists()]
    print(f"{len(lines)} Spanish lines: {len(lines) - len(todo)} cloned, {len(todo)} to render")
    if not todo:
        return

    import torch
    import torchaudio as ta
    from chatterbox.mtl_tts import ChatterboxMultilingualTTS

    model = ChatterboxMultilingualTTS.from_pretrained(device="cpu")
    OUT.mkdir(parents=True, exist_ok=True)
    kw = {k: v for k, v in CLONE.items() if k != "model"}
    started = time.time()
    for i, line in enumerate(todo, 1):
        seed = seed_map.get(line["key"], 0)
        torch.manual_seed(int(line["key"], 16) + seed * 7919)
        wav = model.generate(line["say"], audio_prompt_path=str(REFERENCE), **kw)
        path = take_path(line, seed_map)
        tmp = path.with_suffix(".tmp.wav")
        ta.save(str(tmp), wav.clamp(-1, 1), model.sr, encoding="PCM_S", bits_per_sample=16)
        tmp.replace(path)  # never leave a half-written take behind
        left = (time.time() - started) / i * (len(todo) - i)
        print(f"  {i}/{len(todo)}  {line['key']}  ~{left / 60:.0f} min left", flush=True)


if __name__ == "__main__":
    sys.exit(main())
