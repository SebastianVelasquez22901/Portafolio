"""Pre-renders A.E.G.I.S.'s voice: every line it can say, synthesised with an open Piper
voice (English) or that same voice cloned into Spanish (clone.py), shaped into a dark,
mid-low and melodic character, so the page plays a small clip instead of the browser's
own speech engine.

  npm run aegis:voice                 lines.json (from the code), Spanish takes, then render what changed
  python generate.py --audition       sample lines in every candidate voice, dry and processed
  python generate.py --check [N]      transcribe N clips with Whisper and measure loudness
  python generate.py --trim KEY…      cut these Spanish takes where the line ends (Whisper word times)

Clips land in public/voice/<lang>/<key>.mp3 and their index in
src/components/Aegis/voice-manifest.json. Nothing is downloaded by visitors except the
clip of the line being spoken.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import random
import re
import subprocess
import sys
import tempfile
import unicodedata
import wave
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
MODELS = HERE / "models"
LINES = HERE / "lines.json"
OUT = ROOT / "public" / "voice"
MANIFEST = ROOT / "src" / "components" / "Aegis" / "voice-manifest.json"
AUDITION = HERE / "audition"
# Where a cloned take ends, in seconds, by take name: Chatterbox sometimes keeps going
# after a short line (babble, a repeated word), and these cut it off. Written by --trim.
TRIMS = HERE / "cloned" / "trims.json"

# English: chosen with --audition (male, clear, open licence; see README.md). Spanish:
# the English voice itself, cloned by clone.py, so A.E.G.I.S. sounds the same in both.
CLONE_VOICE = "aegis-clone"
VOICES = {"es": CLONE_VOICE, "en": "en_US-joe-medium"}
CANDIDATES = {
    "es": ["es_MX-claude-high", "es_MX-ald-medium", "es_ES-davefx-medium"],
    "en": ["en_US-joe-medium", "en_US-john-medium", "en_US-norman-medium"],
}

# The character: dark, mid-low, eloquent and melodic. Slower than natural, with more
# intonation than each voice's default (noise_scale) and a freer rhythm (noise_w),
# so it phrases rather than recites.
SYNTH = {
    "es_MX-claude-high": {"length_scale": 1.12, "noise_scale": 0.8, "noise_w_scale": 0.9},
    "en_US-joe-medium": {"length_scale": 1.12},
}
# How much wider the intonation is made than the voice's own (1 = untouched), with Praat:
# rises rise further and falls fall further, timbre and timing intact.
MELODY = {"es_MX-claude-high": 1.4, "en_US-joe-medium": 1.6, CLONE_VOICE: 1.6}
# Silence between sentences: room for each line to land.
SENTENCE_PAUSE = 0.32

# Pitched down with the formants (a bigger body, not a sped-down tape), an octave-down
# shadow underneath, a trace of metal, a short room and a long dark hall behind it.
FX = {
    "octave": 0.20,  # level of the double an octave below
    "metal": 0.06,  # level of the comb-filtered layer
    "room": 0.08,  # level of the early reflections
    "hall": 0.22,  # level of the long, low-passed tail
    "dark": -4.0,  # dB above 5 kHz
    "drive": 1.25,  # soft saturation before the final level
}

# Pitch factor per voice: mid-low, about 135 Hz and 91 Hz after processing, from
# 182 Hz and 99 Hz dry.
# The clone gets the English chain unchanged: chosen by ear as "the English voice, in Spanish".
PITCH = {"es_MX-claude-high": 0.74, "en_US-joe-medium": 0.92, CLONE_VOICE: 0.92}
DEFAULT_PITCH = 0.84

TARGET_RMS_DB = -19.0  # loudness of the speech itself, measured where there is speech
PEAK_DB = -1.5
MP3_BITRATE = "56k"
RATE = 22050


def fx_graph(fx: dict, p: float) -> str:
    return ";".join(
        [
            "[0:a]asplit=3[a][b][c]",
            f"[a]rubberband=pitch={p}:formant=shifted:pitchq=quality[main]",
            f"[b]rubberband=pitch={p / 2}:formant=preserved:pitchq=quality,lowpass=f=1000,volume={fx['octave']}[oct]",
            f"[c]rubberband=pitch={p}:formant=shifted:pitchq=quality,highpass=f=700,"
            f"aecho=0.9:0.9:4|7|11:0.6|0.45|0.3,volume={fx['metal']}[metal]",
            "[main][oct][metal]amix=inputs=3:normalize=0,"
            "highpass=f=45,"
            "equalizer=f=110:t=q:w=0.9:g=3.5,"
            "equalizer=f=400:t=q:w=1.2:g=-3,"
            "equalizer=f=2800:t=q:w=1.0:g=2,"
            f"treble=g={fx['dark']}:f=5000,"
            f"aecho=1:1:29|47|71:{fx['room']}|{fx['room'] * 0.7:.3f}|{fx['room'] * 0.45:.3f},"
            "asplit=2[dry][send]",
            # The hall: sparse late echoes, darker the later they come.
            f"[send]aecho=1:1:110|170|250|360|500:0.5|0.38|0.28|0.2|0.13,lowpass=f=2600,highpass=f=150,volume={fx['hall']}[hall]",
            "[dry][hall]amix=inputs=2:normalize=0,"
            f"volume={fx['drive']},asoftclip=type=tanh,volume={1 / fx['drive']:.3f}[out]",
        ]
    )


def ffmpeg(args: list[str], data: bytes | None = None) -> bytes:
    run = subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", *args], input=data, capture_output=True)
    if run.returncode:
        raise RuntimeError(run.stderr.decode(errors="replace"))
    return run.stdout


_voices: dict = {}


def piper_voice(name: str):
    from piper import PiperVoice

    if name not in _voices:
        path = MODELS / f"{name}.onnx"
        if not path.exists():
            sys.exit(f"Missing voice {path}. Download it: python -m piper.download_voices --data-dir models {name}")
        _voices[name] = PiperVoice.load(path)
    return _voices[name]


def synthesize(text: str, voice: str, synth: dict | None = None) -> tuple[np.ndarray, int]:
    from piper import SynthesisConfig

    v = piper_voice(voice)
    chunks = list(v.synthesize(text, SynthesisConfig(**(synth if synth is not None else SYNTH.get(voice, {})))))
    rate = chunks[0].sample_rate
    pause = np.zeros(int(SENTENCE_PAUSE * rate), dtype=np.float32)
    parts = []
    for i, c in enumerate(chunks):
        if i:
            parts.append(pause)
        parts.append(c.audio_int16_array.astype(np.float32) / 32768)
    return np.concatenate(parts), rate


def cloned_take(line: dict) -> tuple[np.ndarray, int]:
    """The dry Spanish take clone.py rendered for this line."""
    import clone

    path = clone.take_path(line)
    if not path.exists():
        sys.exit(f"Missing Spanish take for {line['key']}. Render it: cd aegis-voice && .venv-clone/Scripts/python clone.py")
    with wave.open(str(path)) as w:
        rate, raw = w.getframerate(), w.readframes(w.getnframes())
    audio = np.frombuffer(raw, "<i2").astype(np.float32) / 32768
    end = trims().get(path.stem)
    return (audio[: int(end * rate)] if end else audio), rate


def trims() -> dict[str, float]:
    return json.loads(TRIMS.read_text(encoding="utf-8")) if TRIMS.exists() else {}


def voice_line(line: dict) -> tuple[np.ndarray, int]:
    voice = VOICES[line["lang"]]
    return cloned_take(line) if voice == CLONE_VOICE else synthesize(line["say"], voice)


def intonate(audio: np.ndarray, rate: int, k: float) -> np.ndarray:
    """Widens the pitch contour around its median by `k` (on a log scale), by PSOLA."""
    if k == 1:
        return audio
    import parselmouth
    from parselmouth.praat import call

    sound = parselmouth.Sound(audio.astype(np.float64), sampling_frequency=rate)
    manipulation = call(sound, "To Manipulation", 0.01, 60, 400)
    tier = call(manipulation, "Extract pitch tier")
    if call(tier, "Get number of points") < 2:
        return audio
    ref = call(tier, "Get mean (curve)", 0, 0)
    call(tier, "Formula", f"{ref} * (self / {ref}) ^ {k}")
    call([manipulation, tier], "Replace pitch tier")
    out = call(manipulation, "Get resynthesis (overlap-add)")
    return out.values[0].astype(np.float32)


def process(audio: np.ndarray, rate: int, fx: dict | None, pitch: float = DEFAULT_PITCH, melody: float = 1.0) -> np.ndarray:
    """Intonation, effects (if any), then trimmed and levelled so every line sits at the same loudness."""
    audio = intonate(audio, rate, melody)
    if fx:
        with tempfile.TemporaryDirectory() as tmp:
            src = Path(tmp) / "in.wav"
            write_wav(src, audio, rate)
            raw = ffmpeg(["-i", str(src), "-filter_complex", fx_graph(fx, pitch), "-map", "[out]", "-ar", str(RATE), "-ac", "1", "-f", "f32le", "-"])
        audio = np.frombuffer(raw, dtype=np.float32).copy()
    elif rate != RATE:
        raw = ffmpeg(["-f", "f32le", "-ar", str(rate), "-ac", "1", "-i", "-", "-ar", str(RATE), "-f", "f32le", "-"], audio.tobytes())
        audio = np.frombuffer(raw, dtype=np.float32).copy()
    return level(trim(audio))


def frames_db(audio: np.ndarray, size: int = 441) -> np.ndarray:
    n = len(audio) // size
    if n == 0:
        return np.array([-120.0])
    rms = np.sqrt(np.mean(audio[: n * size].reshape(n, size) ** 2, axis=1) + 1e-12)
    return 20 * np.log10(rms)


def trim(audio: np.ndarray) -> np.ndarray:
    size = 441
    db = frames_db(audio, size)
    loud = np.where(db > db.max() - 45)[0]
    if not len(loud):
        return audio
    start = max(0, loud[0] * size - int(0.03 * RATE))
    end = min(len(audio), (loud[-1] + 1) * size + int(0.6 * RATE))  # keep the hall's tail
    return audio[start:end]


def speech_rms_db(audio: np.ndarray) -> float:
    db = frames_db(audio)
    active = db[db > db.max() - 30]
    return float(10 * np.log10(np.mean(10 ** (active / 10))))


def level(audio: np.ndarray) -> np.ndarray:
    audio = audio * 10 ** ((TARGET_RMS_DB - speech_rms_db(audio)) / 20)
    ceiling = 10 ** (PEAK_DB / 20)
    # A soft knee above the ceiling instead of hard clipping.
    over = np.abs(audio) > ceiling * 0.8
    if over.any():
        knee = ceiling * 0.8
        audio = np.where(over, np.sign(audio) * (knee + (ceiling - knee) * np.tanh((np.abs(audio) - knee) / (ceiling - knee))), audio)
    return audio.astype(np.float32)


def write_wav(path: Path, audio: np.ndarray, rate: int) -> None:
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(rate)
        w.writeframes((np.clip(audio, -1, 1) * 32767).astype("<i2").tobytes())


def encode_mp3(audio: np.ndarray, path: Path) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    ffmpeg(["-f", "f32le", "-ar", str(RATE), "-ac", "1", "-i", "-", "-c:a", "libmp3lame", "-b:a", MP3_BITRATE, "-map_metadata", "-1", str(path)], audio.tobytes())


def version(line: dict, voice: str) -> str:
    if voice == CLONE_VOICE:
        import clone

        stem = clone.take_path(line).stem
        end = trims().get(stem)
        voice = f"{voice}:{stem}" + (f"@{end}" if end else "")
    recipe = json.dumps([line["say"], voice, SYNTH.get(voice, {}), MELODY.get(voice, 1.0), SENTENCE_PAUSE, FX, PITCH.get(voice, DEFAULT_PITCH), TARGET_RMS_DB, PEAK_DB, MP3_BITRATE, RATE], sort_keys=True, ensure_ascii=False)
    return hashlib.sha1(recipe.encode()).hexdigest()[:8]


def load_lines() -> list[dict]:
    if not LINES.exists():
        sys.exit("lines.json is missing. Run: node scripts/voice-lines.ts")
    return json.loads(LINES.read_text(encoding="utf-8"))


# ── Render ───────────────────────────────────────────────────────────────────


def render() -> None:
    lines = load_lines()
    old = json.loads(MANIFEST.read_text(encoding="utf-8")) if MANIFEST.exists() else {}
    manifest: dict[str, dict[str, list]] = {"es": {}, "en": {}}
    todo = []
    for line in lines:
        lang, key = line["lang"], line["key"]
        v = version(line, VOICES[lang])
        prior = old.get(lang, {}).get(key)
        if prior and prior[1] == v and (OUT / lang / f"{key}.mp3").exists():
            manifest[lang][key] = prior
        else:
            todo.append((line, v))

    print(f"{len(lines)} lines: {len(lines) - len(todo)} up to date, {len(todo)} to render")

    def finish(job):
        line, v, audio, rate = job
        voice = VOICES[line["lang"]]
        out = process(audio, rate, FX, PITCH.get(voice, DEFAULT_PITCH), MELODY.get(voice, 1.0))
        encode_mp3(out, OUT / line["lang"] / f"{line['key']}.mp3")
        return line, v, round(len(out) / RATE * 1000)

    def save() -> dict:
        ordered = {lang: dict(sorted(manifest[lang].items())) for lang in ("es", "en")}
        MANIFEST.write_text(json.dumps(ordered, separators=(",", ":")) + "\n", encoding="utf-8")
        return ordered

    # Few workers: each runs three rubberband passes, and memory matters more than speed.
    # Interrupted, it keeps what it finished, and the next run picks up from there.
    futures: list = []

    def collect(keep: int) -> None:
        while len(futures) > keep:
            line, v, ms = futures.pop(0).result()
            manifest[line["lang"]][line["key"]] = [ms, v]

    try:
        with ThreadPoolExecutor(max_workers=2) as pool:
            for i, (line, v) in enumerate(todo, 1):
                audio, rate = voice_line(line)
                futures.append(pool.submit(finish, (line, v, audio, rate)))
                collect(4)  # never more than a few lines of raw audio held at once
                if i % 25 == 0 or i == len(todo):
                    print(f"  rendered {i}/{len(todo)}")
            collect(0)
    finally:
        save()

    # Clips for lines that no longer exist.
    removed = 0
    for lang in ("es", "en"):
        for clip in (OUT / lang).glob("*.mp3") if (OUT / lang).exists() else []:
            if clip.stem not in manifest[lang]:
                clip.unlink()
                removed += 1

    ordered = save()
    size = sum(p.stat().st_size for p in OUT.rglob("*.mp3"))
    print(f"voice-manifest.json: {sum(len(m) for m in ordered.values())} clips, {size / 1e6:.1f} MB, {removed} removed")


# ── Measuring ────────────────────────────────────────────────────────────────


def median_f0(audio: np.ndarray, rate: int) -> float:
    """Median pitch of the voiced frames, by autocorrelation."""
    size, hop = int(0.04 * rate), int(0.01 * rate)
    lo, hi = int(rate / 400), int(rate / 55)
    gate = np.max(np.abs(audio)) * 0.1
    f0s = []
    for start in range(0, len(audio) - size, hop):
        frame = audio[start : start + size]
        if np.sqrt(np.mean(frame**2)) < gate * 0.3:
            continue
        frame = frame - frame.mean()
        ac = np.correlate(frame, frame, mode="full")[size - 1 :]
        if ac[0] <= 0:
            continue
        lag = lo + int(np.argmax(ac[lo:hi]))
        if ac[lag] / ac[0] > 0.5:
            f0s.append(rate / lag)
    return float(np.median(f0s)) if f0s else 0.0


def words(text: str) -> list[str]:
    text = unicodedata.normalize("NFD", text.lower())
    text = "".join(ch for ch in text if unicodedata.category(ch) != "Mn")
    return re.findall(r"[a-z0-9]+", text)


def wer(ref: str, hyp: str) -> float:
    r, h = words(ref), words(hyp)
    d = list(range(len(h) + 1))
    for i in range(1, len(r) + 1):
        prev, d[0] = d[0], i
        for j in range(1, len(h) + 1):
            cur = min(d[j] + 1, d[j - 1] + 1, prev + (r[i - 1] != h[j - 1]))
            prev, d[j] = d[j], cur
    return d[len(h)] / max(1, len(r))


_whisper = None


def whisper():
    global _whisper
    if _whisper is None:
        from faster_whisper import WhisperModel

        _whisper = WhisperModel("small", device="cpu", compute_type="int8")
    return _whisper


def transcribe(path: Path, lang: str) -> str:
    # Decoded here: faster-whisper's own decoder breaks on some PyAV versions.
    audio = np.frombuffer(ffmpeg(["-i", str(path), "-ar", "16000", "-ac", "1", "-f", "f32le", "-"]), dtype=np.float32)
    segments, _ = whisper().transcribe(audio, language=lang, beam_size=1, vad_filter=False)
    return " ".join(s.text.strip() for s in segments)


SAMPLE_FROM = ["copy.intro", "reply.company_info", "reaction.portrait", "reply.copy_email"]


def samples(lines: list[dict], lang: str) -> list[dict]:
    picked = []
    for source in SAMPLE_FROM:
        match = [l for l in lines if l["lang"] == lang and l["from"] == source]
        if match:
            picked.append(sorted(match, key=lambda l: -len(l["text"]))[0])
    return picked


def audition() -> None:
    lines = load_lines()
    for lang in ("es", "en"):
        print(f"\n{lang}: voice                     F0 dry   F0 fx   WER dry  WER fx")
        for name in CANDIDATES[lang]:
            if not (MODELS / f"{name}.onnx").exists():
                print(f"    {name:<26} (not downloaded)")
                continue
            f0d, f0f, wd, wf = [], [], [], []
            for i, line in enumerate(samples(lines, lang)):
                audio, rate = synthesize(line["say"], name)
                dry, wet = process(audio, rate, None), process(audio, rate, FX, PITCH.get(name, DEFAULT_PITCH), MELODY.get(name, 1.0))
                base = AUDITION / lang / f"{name}_{i}"
                encode_mp3(dry, base.with_name(base.name + "_dry.mp3"))
                encode_mp3(wet, base.with_name(base.name + "_fx.mp3"))
                f0d.append(median_f0(dry, RATE))
                f0f.append(median_f0(wet, RATE))
                wd.append(wer(line["text"], transcribe(base.with_name(base.name + "_dry.mp3"), lang)))
                wf.append(wer(line["text"], transcribe(base.with_name(base.name + "_fx.mp3"), lang)))
            print(f"    {name:<26} {np.median(f0d):5.0f} Hz {np.median(f0f):5.0f} Hz  {np.mean(wd):6.1%}  {np.mean(wf):6.1%}")
    print(f"\nListen: {AUDITION}")


def check(n: int) -> None:
    lines = load_lines()
    manifest = json.loads(MANIFEST.read_text(encoding="utf-8"))
    missing = [l for l in lines if l["key"] not in manifest.get(l["lang"], {})]
    print(f"coverage: {len(lines) - len(missing)}/{len(lines)} lines have a clip")
    for l in missing[:10]:
        print(f"  missing [{l['lang']}] {l['text'][:80]}")

    random.seed(7)
    pick = random.sample(lines, min(n, len(lines)))
    results, loud, peaks = [], [], []
    for line in pick:
        path = OUT / line["lang"] / f"{line['key']}.mp3"
        raw = ffmpeg(["-i", str(path), "-ar", str(RATE), "-ac", "1", "-f", "f32le", "-"])
        audio = np.frombuffer(raw, dtype=np.float32)
        loud.append(speech_rms_db(audio))
        peaks.append(20 * np.log10(np.max(np.abs(audio)) + 1e-9))
        heard = transcribe(path, line["lang"])
        results.append((wer(line["text"], heard), line, heard))
    results.sort(key=lambda r: -r[0])
    print(f"\nWhisper on {len(pick)} clips: mean WER {np.mean([r[0] for r in results]):.1%}, median {np.median([r[0] for r in results]):.1%}")
    print(f"loudness: speech {np.mean(loud):.1f} dBFS (spread {np.min(loud):.1f} … {np.max(loud):.1f}), peaks max {np.max(peaks):.1f} dBFS")
    print("\nworst lines:")
    for score, line, heard in results[:8]:
        print(f"  {score:5.0%} [{line['lang']}] {line['text'][:90]}\n        heard: {heard[:90]}")


def trim_takes(keys: list[str]) -> None:
    """Ends each take just after the first time Whisper hears the line's last word."""
    import difflib

    import clone

    found = trims()
    for line in load_lines():
        if line["lang"] != "es" or line["key"] not in keys:
            continue
        path = clone.take_path(line)
        audio = np.frombuffer(ffmpeg(["-i", str(path), "-ar", "16000", "-ac", "1", "-f", "f32le", "-"]), dtype=np.float32)
        segments, _ = whisper().transcribe(audio, language="es", beam_size=1, vad_filter=False, word_timestamps=True)
        heard = [(w, words(w.word)) for s in segments for w in s.words]
        ref = words(line["text"])
        last = ref[-1]
        # The line's last word, once enough of the line has gone by to reach it.
        ends = [w.end for i, (w, ws) in enumerate(heard) if i >= len(ref) // 2 - 1 and any(difflib.SequenceMatcher(None, last, x).ratio() >= 0.6 for x in ws)]
        if not ends:
            print(f"  {line['key']}: last word not heard, left as is ({' '.join(w.word for w, _ in heard)[:60]!r})")
            continue
        found[path.stem] = round(min(ends[0] + 0.12, len(audio) / 16000), 2)
        print(f"  {line['key']}: ends at {found[path.stem]} s of {len(audio) / 16000:.1f} s  {line['text'][:50]!r}")
    TRIMS.write_text(json.dumps(dict(sorted(found.items())), indent=1) + "\n", encoding="utf-8")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--audition", action="store_true")
    parser.add_argument("--check", nargs="?", type=int, const=60, metavar="N")
    parser.add_argument("--trim", nargs="+", metavar="KEY")
    args = parser.parse_args()
    if args.audition:
        audition()
    elif args.trim:
        trim_takes(args.trim)
    elif args.check:
        check(args.check)
    else:
        render()
