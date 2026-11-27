"""Builds the synthetic training set: templates × entity aliases × noise.

Each example is a list of normalised words, one BIO entity tag per word, and an
intent. Typos, filler words and dropped words make the model tolerant of how people
actually type. The honest test is data/holdout.jsonl, written by hand and never
generated from these templates.
"""

import json
import random
import re
from pathlib import Path

from intents import (COMMAND_INTENTS, COMMAND_WRAP, ENTITIES, FILLERS_EN, FILLERS_ES, OOD, OOD_FRAMES, OOD_X,
                     QUESTION_INTENTS, QUESTION_WRAP, SYNONYMS, T)
from normalize import words

SLOT = re.compile(r"\{(\w+)\}")
KEYBOARD = "qwertyuiopasdfghjklzxcvbnm"

OOD_TOPICS = [
    "la luna", "la historia de roma", "cocina italiana", "bitcoin", "los dinosaurios", "el clima", "matematicas",
    "los gatos", "fisica cuantica", "la segunda guerra mundial", "google", "microsoft", "netflix", "harry potter",
    "the moon", "roman history", "italian food", "dinosaurs", "cats", "quantum physics", "taylor swift", "the stock market",
]
OOD_TEMPLATES = [
    "que sabes de {T}", "hablame de {T}", "explicame {T}", "cuentame sobre {T}", "que opinas de {T}",
    "tell me about {T}", "what do you know about {T}", "explain {T}", "what do you think of {T}",
]


def typo(word: str, rng: random.Random) -> str:
    if len(word) < 4:
        return word
    i = rng.randrange(1, len(word) - 1)
    kind = rng.randrange(4)
    if kind == 0:
        return word[:i] + word[i + 1 :]
    if kind == 1:
        return word[: i - 1] + word[i] + word[i - 1] + word[i + 1 :]
    if kind == 2:
        return word[:i] + word[i] + word[i:]
    return word[:i] + rng.choice(KEYBOARD) + word[i + 1 :]


def swap_synonyms(ws: list[str], rng: random.Random) -> list[str]:
    out: list[str] = []
    for w in ws:
        if w in SYNONYMS and rng.random() < 0.35:
            out += words(rng.choice(SYNONYMS[w]))
        else:
            out.append(w)
    return out


def fill(template: str, rng: random.Random) -> tuple[list[str], list[str]]:
    out_words: list[str] = []
    tags: list[str] = []
    pos = 0
    for m in SLOT.finditer(template):
        lead = swap_synonyms(words(template[pos : m.start()]), rng)
        out_words += lead
        tags += ["O"] * len(lead)
        kind = m.group(1)
        alias = rng.choice(rng.choice(list(ENTITIES[kind].values())))
        ent = words(alias)
        out_words += ent
        tags += [f"B-{kind}"] + [f"I-{kind}"] * (len(ent) - 1)
        pos = m.end()
    tail = swap_synonyms(words(template[pos:]), rng)
    out_words += tail
    tags += ["O"] * len(tail)
    return out_words, tags


def noisy(ws: list[str], tags: list[str], rng: random.Random) -> tuple[list[str], list[str]]:
    ws, tags = list(ws), list(tags)
    if rng.random() < 0.25:
        f = words(rng.choice(FILLERS_ES + FILLERS_EN))
        ws, tags = f + ws, ["O"] * len(f) + tags
    if rng.random() < 0.1:
        f = words(rng.choice(FILLERS_ES + FILLERS_EN))
        ws, tags = ws + f, tags + ["O"] * len(f)
    if rng.random() < 0.2:
        i = rng.randrange(len(ws))
        ws[i] = typo(ws[i], rng)
    if len(ws) > 3 and rng.random() < 0.06:
        candidates = [i for i, t in enumerate(tags) if t == "O"]
        if candidates:
            i = rng.choice(candidates)
            del ws[i]
            del tags[i]
    return ws, tags


def wrap(intent: str, ws: list[str], tags: list[str], rng: random.Random) -> tuple[list[str], list[str]]:
    pool = QUESTION_WRAP if intent in QUESTION_INTENTS else COMMAND_WRAP if intent in COMMAND_INTENTS else None
    if pool and rng.random() < 0.3:
        w = words(rng.choice(pool))
        return w + ws, ["O"] * len(w) + tags
    return ws, tags


def build(per_intent: int = 650, seed: int = 7) -> list[dict]:
    rng = random.Random(seed)
    data: list[dict] = []
    for intent, templates in T.items():
        seen = set()
        attempts = 0
        while len(seen) < per_intent and attempts < per_intent * 6:
            attempts += 1
            ws, tags = noisy(*wrap(intent, *fill(rng.choice(templates), rng), rng), rng)
            key = " ".join(ws)
            if not ws or key in seen:
                continue
            seen.add(key)
            data.append({"words": ws, "tags": tags, "intent": intent})
    ood_seen = set()
    ood_sources = OOD + [t.replace("{T}", topic) for t in OOD_TEMPLATES for topic in OOD_TOPICS]
    ood_sources += [f.replace("{X}", x) for f in OOD_FRAMES for x in OOD_X]
    attempts = 0
    while len(ood_seen) < int(per_intent * 1.6) and attempts < per_intent * 30:
        attempts += 1
        ws = words(rng.choice(ood_sources))
        ws, tags = noisy(ws, ["O"] * len(ws), rng)
        key = " ".join(ws)
        if not ws or key in ood_seen:
            continue
        ood_seen.add(key)
        data.append({"words": ws, "tags": tags, "intent": "ood"})
    # Real sentences mined from MASSIVE and Tatoeba (external.py), with lighter noise.
    ext_path = Path(__file__).parent / "data" / "external.jsonl"
    if ext_path.exists():
        ext = [json.loads(l) for l in ext_path.open(encoding="utf-8")]
        ext_ood = [e for e in ext if e["intent"] == "ood"]
        rng.shuffle(ext_ood)
        for e in [e for e in ext if e["intent"] != "ood"] + ext_ood[: int(per_intent * 1.6)]:
            ws, tags = e["words"], e["tags"]
            if rng.random() < 0.3:
                ws, tags = noisy(ws, tags, rng)
            data.append({"words": ws, "tags": tags, "intent": e["intent"]})
    rng.shuffle(data)
    return data


if __name__ == "__main__":
    data = build()
    out = Path(__file__).parent / "data" / "train.jsonl"
    with out.open("w", encoding="utf-8") as f:
        for ex in data:
            f.write(json.dumps(ex, ensure_ascii=False) + "\n")
    intents = sorted({ex["intent"] for ex in data})
    print(f"{len(data)} examples, {len(intents)} intents -> {out}")
