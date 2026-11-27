"""Packs the trained model for the browser.

model.bin   weight matrices quantised to int8 per output row, then float32 scales,
            biases and LayerNorm parameters, back to back (little-endian).
model.json  architecture, tokenizer, labels, entity aliases, threshold and the byte
            layout of every tensor in model.bin.
golden.json reference logits computed from the *dequantised* weights, so the
            TypeScript forward pass can be checked against PyTorch exactly.
"""

import json
from pathlib import Path

import numpy as np
import torch

from common import ARTIFACTS, load, predict
from intents import ENTITIES
from normalize import words as to_words

OUT = Path(__file__).parent.parent / "src" / "components" / "Aegis" / "model"
GOLDEN = [
    "llevame a sus proyectos", "abre lo de la empresa de los rollos", "sabe docker?", "quien es sebastian",
    "toca la guitarra", "cambia a ingles", "quiero dejarle un mensaje", "what is the capital of france",
    "highlight react", "y en incomel que hacia",
]


def quantise(w: np.ndarray) -> tuple[np.ndarray, np.ndarray]:
    scale = np.abs(w).max(axis=1) / 127.0
    scale[scale == 0] = 1.0
    q = np.clip(np.round(w / scale[:, None]), -127, 127).astype(np.int8)
    return q, scale.astype(np.float32)


def main():
    model, bpe, meta = load()
    report = json.loads((ARTIFACTS / "report.json").read_text(encoding="utf-8"))
    final_path = ARTIFACTS / "report_final.json"
    final = json.loads(final_path.read_text(encoding="utf-8")) if final_path.exists() else None
    final_metrics = {k: final[k] for k in ("holdout_size", "intent_accuracy", "entity_f1", "ood_rejection")} if final else None
    state = {k: v.numpy() for k, v in model.state_dict().items()}

    blobs: list[bytes] = []
    layout: dict[str, dict] = {}
    offset = 0

    def add(name: str, arr: np.ndarray, dtype: str):
        nonlocal offset
        data = arr.astype(np.int8 if dtype == "i8" else "<f4").tobytes()
        layout[name] = {"offset": offset, "shape": list(arr.shape), "dtype": dtype}
        blobs.append(data)
        offset += len(data)
        pad = (-offset) % 4  # keep float32 views aligned
        if pad:
            blobs.append(b"\0" * pad)
            offset += pad

    dequantised = {}
    for name, arr in state.items():
        if arr.ndim == 2:
            q, s = quantise(arr)
            add(name, q, "i8")
            add(name + ".scale", s, "f32")
            dequantised[name] = torch.from_numpy(q.astype(np.float32) * s[:, None])
        else:
            add(name, arr, "f32")
            dequantised[name] = torch.from_numpy(arr.copy())

    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / "model.bin").write_bytes(b"".join(blobs))

    entities = {kind: {ent: list(aliases) for ent, aliases in group.items()} for kind, group in ENTITIES.items()}
    spec = {
        "config": meta["config"],
        "vocab": meta["vocab"],
        "merges": [list(m) for m in meta["merges"]],
        "intents": meta["intents"],
        "tags": meta["tags"],
        "threshold": report["threshold"],
        "entities": entities,
        "layout": layout,
        "metrics": {k: report[k] for k in ("holdout_size", "intent_accuracy", "entity_f1", "ood_rejection")},
        "final_metrics": final_metrics,
        "params": meta["params"],
        "bytes": offset,
    }
    (OUT / "model.json").write_text(json.dumps(spec, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    # The entity catalog alone, small enough to ship in the main bundle for the keyword fallback.
    (OUT / "entities.json").write_text(json.dumps(entities, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")

    # Golden logits from the quantised weights.
    model.load_state_dict(dequantised)
    golden = []
    for text in GOLDEN:
        p = predict(model, bpe, meta, to_words(text))
        golden.append({"text": text, "intent": p["intent"], "intent_logits": p["intent_logits"], "tag_logits": p["tag_logits"]})
    (Path(__file__).parent / "artifacts" / "golden.json").write_text(json.dumps(golden), encoding="utf-8")

    print(f"model.bin {offset / 1024:.0f} KB, model.json {(OUT / 'model.json').stat().st_size / 1024:.0f} KB -> {OUT}")


if __name__ == "__main__":
    main()
