"""Turns the words the model tagged as an entity into a real entity id.

Matches against every alias in intents.ENTITIES, tolerating typos by normalised edit
distance. When the tagger found nothing, it falls back to scanning the sentence for
any known alias. src/components/Aegis/nlu/resolver.ts mirrors this file.
"""

from intents import ENTITIES
from normalize import normalize


def edit_distance(a: str, b: str) -> int:
    prev = list(range(len(b) + 1))
    for i, ca in enumerate(a, 1):
        cur = [i]
        for j, cb in enumerate(b, 1):
            cur.append(min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (ca != cb)))
        prev = cur
    return prev[-1]


def similarity(a: str, b: str) -> float:
    if not a or not b:
        return 0.0
    return 1 - edit_distance(a, b) / max(len(a), len(b))


def resolve(kind: str, text: str, threshold: float = 0.75) -> str | None:
    text = normalize(text)
    best, best_score = None, 0.0
    for ent_id, aliases in ENTITIES[kind].items():
        for alias in aliases:
            score = similarity(text, normalize(alias))
            if score > best_score:
                best, best_score = ent_id, score
    return best if best_score >= threshold else None


def scan(kind: str, words: list[str]) -> str | None:
    """Longest alias that appears as whole words in the sentence."""
    padded = f" {' '.join(words)} "
    best, best_len = None, 0
    for ent_id, aliases in ENTITIES[kind].items():
        for alias in aliases:
            a = normalize(alias)
            if len(a) > best_len and f" {a} " in padded:
                best, best_len = ent_id, len(a)
    return best


def spans(words: list[str], tags: list[str]) -> list[tuple[str, str]]:
    out: list[tuple[str, str]] = []
    kind, buf = None, []
    for w, t in zip(words, tags):
        if t.startswith("B-") or (t.startswith("I-") and kind != t[2:]):
            if kind:
                out.append((kind, " ".join(buf)))
            kind, buf = t[2:], [w]
        elif t.startswith("I-"):
            buf.append(w)
        else:
            if kind:
                out.append((kind, " ".join(buf)))
            kind, buf = None, []
    if kind:
        out.append((kind, " ".join(buf)))
    return out


def entities(words: list[str], tags: list[str]) -> dict[str, str]:
    found: dict[str, str] = {}
    for kind, text in spans(words, tags):
        ent = resolve(kind, text)
        if ent and kind not in found:
            found[kind] = ent
    return found
