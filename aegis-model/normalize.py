"""Text normalisation shared by training and the browser.

The TypeScript port lives in src/components/Aegis/nlu/normalize.ts and must stay
byte-for-byte equivalent: lowercase, strip accents, keep only [a-z0-9], collapse
everything else into single spaces.
"""

import re
import unicodedata

_NON_ALNUM = re.compile(r"[^a-z0-9]+")


def normalize(text: str) -> str:
    text = unicodedata.normalize("NFD", text.lower())
    text = "".join(ch for ch in text if not unicodedata.combining(ch))
    return _NON_ALNUM.sub(" ", text).strip()


def words(text: str) -> list[str]:
    norm = normalize(text)
    return norm.split(" ") if norm else []
