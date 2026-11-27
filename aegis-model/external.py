"""Mines real sentences from open corpora into training examples.

Sources (downloaded into data/external/, not committed):
  - Amazon MASSIVE 1.1, es-ES and en-US (CC BY 4.0): real requests people make to
    voice assistants. Greetings and jokes map to our intents; most other scenarios
    (weather, alarms, recipes, trivia…) are out-of-domain negatives.
  - Tatoeba per-language exports, spa and eng (CC BY 2.0 FR): everyday sentences.
    Exact small-talk patterns ("¿cómo estás?", "gracias", "adiós") feed the
    conversational intents; short questions about anything else become negatives.

Scenarios that overlap A.E.G.I.S.'s own intents (mute, play music, send email) are
left out, or the model would learn that "silencio" or "pon música" is out of scope.
Run: python -I external.py   (reads untrusted data; -I keeps it off the import path)
"""

import bz2
import json
import random
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))

from intents import ENTITIES  # noqa: E402
from normalize import normalize  # noqa: E402

EXT = HERE / "data" / "external"
OUT = HERE / "data" / "external.jsonl"
rng = random.Random(11)

WAKE_WORDS = {"olly", "alexa", "siri", "google", "cortana"}
# Overlap with our own intents: never use these as negatives.
SKIP_MASSIVE = re.compile(r"^(email_|audio_volume|play_music|music_|general_greet|general_joke)")

# Anything touching the portfolio's subject matter is kept out of the negatives.
DOMAIN = {normalize(a) for group in ENTITIES.values() for aliases in group.values() for a in aliases if len(normalize(a)) > 2}
DOMAIN_WORDS = re.compile(
    r"\b(sebastian|aegis|portafolio|portfolio|proyecto|project|experiencia|experience|habilidad|skill|stack|contrat|hire|"
    r"trabaj|work|job|empleo|estudi|study|universidad|university|guitar|musica|music|futbol|football|soccer|bayern|"
    r"libro|book|lee|leer|read|correo|email|mensaje|message|curriculum|resume|programa|code|codigo|idioma|language|"
    r"ingles|english|espanol|spanish|voz|voice|silencio|mute|chiste|joke)",
)

# For A.E.G.I.S., "he" is always Sebastian and "you" is A.E.G.I.S. itself, so corpus
# questions built on personal pronouns look in-domain ("¿qué hace él estos días?").
# Only impersonal questions, or ones about other named people, become negatives.
PRONOUNS = re.compile(
    r"(he|his|him|hes|you|your|youre|i|me|my|im|we|us|our|"
    r"su|sus|le|les|tu|tus|te|ti|usted|ustedes|yo|mi|mis|me|nosotros|nuestro|nuestra|eres|estas|puedes|sabes|quieres|tienes)"
)

SMALL_TALK = {
    "how_are_you": [
        r"^(y tu )?(como estas|como esta usted|como te va|como andas|que tal estas|como has estado|como te encuentras)( hoy)?( tu)?$",
        r"^(hey |hi |hello )?(how are you|how are you doing|how s it going|how have you been|how are things|how do you do)( today)?$",
    ],
    "greet": [
        r"^(hola|buenos dias|buenas tardes|buenas noches|buenas|saludos)( a todos)?$",
        r"^(hello|hi|hey|good morning|good afternoon|good evening|greetings)( there| everyone)?$",
    ],
    "thanks": [
        r"^(gracias|muchas gracias|muchisimas gracias|mil gracias|te lo agradezco|gracias por (todo|tu ayuda|la ayuda))$",
        r"^(thanks|thank you|thank you very much|thanks a lot|many thanks|thank you so much|thanks for (everything|your help))$",
    ],
    "bye": [
        r"^(adios|hasta luego|hasta manana|hasta pronto|nos vemos|chao|hasta la vista)$",
        r"^(goodbye|bye|bye bye|see you|see you later|see you soon|farewell|good night)$",
    ],
    "affirm": [
        r"^(si|claro|por supuesto|de acuerdo|desde luego|claro que si|vale|si claro|si por favor)$",
        r"^(yes|sure|of course|certainly|okay|ok|absolutely|yes please|definitely)$",
    ],
    "deny": [
        r"^(no|no gracias|claro que no|para nada|de ninguna manera|en absoluto|todavia no)$",
        r"^(no|no thanks|no thank you|of course not|not at all|no way|not yet|nope)$",
    ],
}
SMALL_TALK = {k: [re.compile(p) for p in v] for k, v in SMALL_TALK.items()}


def clean(text: str) -> list[str]:
    return [w for w in normalize(text).split(" ") if w and w not in WAKE_WORDS]


def is_domain(ws: list[str]) -> bool:
    joined = f" {' '.join(ws)} "
    return bool(DOMAIN_WORDS.search(joined)) or any(f" {d} " in joined for d in DOMAIN)


def small_talk_intent(ws: list[str]) -> str | None:
    s = " ".join(ws)
    for intent, patterns in SMALL_TALK.items():
        if any(p.match(s) for p in patterns):
            return intent
    return None


def massive(loc: str):
    rows = [json.loads(l) for l in (EXT / "massive" / "1.1" / "data" / f"{loc}.jsonl").open(encoding="utf-8")]
    out, ood = [], []
    for r in rows:
        ws = clean(r["utt"])
        if not ws:
            continue
        if r["intent"] == "general_joke":
            out.append((ws, "joke"))
        elif r["intent"] == "general_greet":
            out.append((ws, small_talk_intent(ws) or ("how_are_you" if re.search(r"como|how", " ".join(ws)) else "greet")))
        elif not SKIP_MASSIVE.match(r["intent"]) and not is_domain(ws):
            ood.append((ws, "ood"))
    rng.shuffle(ood)
    return out + ood[:1300]


def tatoeba(lang: str):
    talk: dict[str, list] = {k: [] for k in SMALL_TALK}
    questions = []
    with (EXT / "tatoeba" / f"{lang}_sentences.tsv").open(encoding="utf-8", errors="replace") as f:
        for line in f:
            parts = line.rstrip("\n").split("\t")
            if len(parts) < 3:
                continue
            text = parts[2]
            ws = clean(text)
            if not ws or len(ws) > 12:
                continue
            intent = small_talk_intent(ws)
            if intent:
                talk[intent].append(ws)
            elif (
                text.strip().endswith("?")
                and 3 <= len(ws) <= 10
                and not is_domain(ws)
                and "él" not in text.lower()
                and not PRONOUNS.search(" ".join(ws))
            ):
                questions.append(ws)
    out = []
    for intent, items in talk.items():
        uniq = list({" ".join(w): w for w in items}.values())
        rng.shuffle(uniq)
        out += [(w, intent) for w in uniq[:150]]
    rng.shuffle(questions)
    out += [(w, "ood") for w in questions[:900]]
    return out


if __name__ == "__main__":
    examples = massive("es-ES") + massive("en-US") + tatoeba("spa") + tatoeba("eng")
    seen, rows = set(), []
    for ws, intent in examples:
        key = " ".join(ws)
        if key in seen:
            continue
        seen.add(key)
        rows.append({"words": ws, "tags": ["O"] * len(ws), "intent": intent, "source": "external"})
    with OUT.open("w", encoding="utf-8") as f:
        for r in rows:
            f.write(json.dumps(r, ensure_ascii=False) + "\n")
    from collections import Counter

    print(f"{len(rows)} external examples -> {OUT}")
    print(dict(Counter(r["intent"] for r in rows)))
