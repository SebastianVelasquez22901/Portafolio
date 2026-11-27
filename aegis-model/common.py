"""Shared encoding helpers and artifact I/O for train, evaluate and export."""

import json
from pathlib import Path

import torch

from model import MAX_LEN, AegisEncoder
from tokenizer import BPE, CLS

HERE = Path(__file__).parent
ARTIFACTS = HERE / "artifacts"
KINDS = ["SECTION", "COMPANY", "PROJECT", "SKILL", "LANG", "LINK"]
TAGS = ["O"] + [f"{p}-{k}" for k in KINDS for p in ("B", "I")]


def encode(bpe: BPE, words: list[str]) -> tuple[list[int], list[int]]:
    """[CLS] + BPE ids (truncated), with the owning word index per token (-1 for [CLS])."""
    ids, owners = bpe.encode_words(words)
    ids, owners = ids[:MAX_LEN], owners[:MAX_LEN]
    return [bpe.index[CLS]] + ids, [-1] + owners


def token_tags(owners: list[int], word_tags: list[str]) -> list[int]:
    """Word-level BIO tags spread over tokens; -100 marks positions the loss ignores."""
    out, prev = [], None
    for o in owners:
        if o < 0:
            out.append(-100)
            continue
        tag = word_tags[o]
        if o == prev and tag.startswith("B-"):
            tag = "I-" + tag[2:]
        out.append(TAGS.index(tag))
        prev = o
    return out


def word_tags_from_tokens(owners: list[int], tag_ids: list[int], n_words: int) -> list[str]:
    """Each word takes the tag predicted for its first token."""
    tags = ["O"] * n_words
    seen = set()
    for o, t in zip(owners, tag_ids):
        if o >= 0 and o not in seen:
            tags[o] = TAGS[t]
            seen.add(o)
    return tags


def save(model: AegisEncoder, bpe: BPE, intents: list[str], extra: dict) -> None:
    ARTIFACTS.mkdir(exist_ok=True)
    torch.save(model.state_dict(), ARTIFACTS / "model.pt")
    meta = {"config": model.config, "vocab": bpe.vocab, "merges": bpe.merges, "intents": intents, "tags": TAGS, **extra}
    (ARTIFACTS / "meta.json").write_text(json.dumps(meta, ensure_ascii=False), encoding="utf-8")


def load() -> tuple[AegisEncoder, BPE, dict]:
    meta = json.loads((ARTIFACTS / "meta.json").read_text(encoding="utf-8"))
    c = meta["config"]
    model = AegisEncoder(c["vocab"], c["intents"], c["tags"], c["d"], c["heads"], c["layers"], c["ff"], dropout=0.0)
    model.load_state_dict(torch.load(ARTIFACTS / "model.pt", weights_only=True))
    model.eval()
    bpe = BPE(meta["vocab"], [tuple(m) for m in meta["merges"]])
    return model, bpe, meta


@torch.no_grad()
def predict(model: AegisEncoder, bpe: BPE, meta: dict, words: list[str]) -> dict:
    ids, owners = encode(bpe, words)
    x = torch.tensor([ids])
    mask = torch.ones_like(x, dtype=torch.bool)
    intent_logits, tag_logits, attn = model(x, mask)
    probs = intent_logits.softmax(-1)[0]
    top = probs.argsort(descending=True)[:3].tolist()
    tags = word_tags_from_tokens(owners, tag_logits[0].argmax(-1).tolist(), len(words))
    return {
        "intent": meta["intents"][top[0]],
        "confidence": float(probs[top[0]]),
        "top3": [(meta["intents"][i], float(probs[i])) for i in top],
        "tags": tags,
        "intent_logits": intent_logits[0].tolist(),
        "tag_logits": tag_logits[0].tolist(),
    }
