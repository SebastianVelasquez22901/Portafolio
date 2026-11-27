"""Scores the trained model on the hand-written test sets and calibrates the
out-of-domain threshold. Writes artifacts/report.json and prints a summary."""

import json
import sys
from collections import Counter

from common import ARTIFACTS, load, predict
from normalize import words as to_words
from resolver import entities, scan

# Which entity each intent needs; when the tagger misses it, the sentence is scanned.
NEEDS = {
    "navigate": "SECTION", "expand_experience": "COMPANY", "collapse_experience": "COMPANY", "company_info": "COMPANY",
    "open_project": "PROJECT", "project_info": "PROJECT", "highlight_skill": "SKILL", "skill_query": "SKILL",
    "set_language": "LANG", "open_link": "LINK",
}


# Different intents that lead to the same action on the page count as understood.
OVERVIEW_OF = {"experience": "experience_overview", "projects": "projects_overview", "skills": "skills_overview",
               "education": "education", "top": "top"}


def same_action(ex, got, ents):
    if got == ex["intent"]:
        return True
    pairs = [(ex["intent"], ex["entities"].get("SECTION"), got), (got, ents.get("SECTION"), ex["intent"])]
    return any(a == "navigate" and OVERVIEW_OF.get(sec) == b for a, sec, b in pairs)


def understand(model, bpe, meta, text):
    ws = to_words(text)
    p = predict(model, bpe, meta, ws)
    ents = entities(ws, p["tags"])
    need = NEEDS.get(p["intent"])
    if need and need not in ents:
        found = scan(need, ws)
        if found:
            ents[need] = found
    return p, ents


def main():
    model, bpe, meta = load()
    final = "--final" in sys.argv
    holdout = [json.loads(l) for l in open(f"data/{'test_final' if final else 'holdout'}.jsonl", encoding="utf-8")]
    ood = [json.loads(l) for l in open(f"data/{'ood_final' if final else 'ood'}.jsonl", encoding="utf-8")]

    results = [(ex, *understand(model, bpe, meta, ex["text"])) for ex in holdout]
    ood_results = [understand(model, bpe, meta, ex["text"])[0] for ex in ood]

    # Threshold, calibrated on the dev set only: drop at most 3 % of correctly understood sentences.
    if final:
        threshold = json.loads((ARTIFACTS / "report.json").read_text(encoding="utf-8"))["threshold"]
    else:
        confs = sorted(p["confidence"] for ex, p, e in results if same_action(ex, p["intent"], e))
        threshold = min(round(confs[int(len(confs) * 0.03)] if confs else 0.5, 3), 0.55)

    def accepted(p):
        return p["intent"] != "ood" and p["confidence"] >= threshold

    correct = sum(1 for ex, p, e in results if same_action(ex, p["intent"], e) and accepted(p))
    strict = sum(1 for ex, p, _ in results if p["intent"] == ex["intent"] and accepted(p))
    tp = fp = fn = 0
    for ex, p, ents in results:
        exp = ex["entities"]
        for kind, ent in ents.items():
            if exp.get(kind) == ent:
                tp += 1
            elif kind in NEEDS.values() and NEEDS.get(ex["intent"]) == kind:
                fp += 1
        for kind, ent in exp.items():
            if ents.get(kind) != ent:
                fn += 1
    precision = tp / (tp + fp) if tp + fp else 0
    recall = tp / (tp + fn) if tp + fn else 0
    f1 = 2 * precision * recall / (precision + recall) if precision + recall else 0
    rejected = sum(1 for p in ood_results if not accepted(p))

    mistakes = [
        {"text": ex["text"], "expected": ex["intent"], "got": p["intent"], "conf": round(p["confidence"], 3)}
        for ex, p, e in results
        if not same_action(ex, p["intent"], e) or not accepted(p)
    ]
    ood_leaks = [
        {"text": ex["text"], "got": p["intent"], "conf": round(p["confidence"], 3)}
        for ex, p in zip(ood, ood_results)
        if accepted(p)
    ]
    confusion = Counter((m["expected"], m["got"]) for m in mistakes)

    report = {
        "holdout_size": len(holdout),
        "intent_accuracy": round(correct / len(holdout), 4),
        "intent_accuracy_strict": round(strict / len(holdout), 4),
        "entity_precision": round(precision, 4),
        "entity_recall": round(recall, 4),
        "entity_f1": round(f1, 4),
        "ood_size": len(ood),
        "ood_rejection": round(rejected / len(ood), 4),
        "threshold": threshold,
        "mistakes": mistakes,
        "ood_leaks": ood_leaks,
        "confusion": [{"expected": e, "got": g, "count": c} for (e, g), c in confusion.most_common()],
    }
    (ARTIFACTS / ("report_final.json" if final else "report.json")).write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")

    print(f"[{'FINAL TEST' if final else 'dev'}] intent accuracy  {report['intent_accuracy']:.1%}  (strict {report['intent_accuracy_strict']:.1%})")
    print(f"entity P/R/F1    {precision:.1%} / {recall:.1%} / {f1:.1%}")
    print(f"ood rejection    {report['ood_rejection']:.1%}   threshold {threshold}")
    for m in mistakes:
        print(f"  ✗ {m['text']!r}: expected {m['expected']}, got {m['got']} ({m['conf']})")
    for m in ood_leaks:
        print(f"  ⚠ ood accepted {m['text']!r} as {m['got']} ({m['conf']})")


if __name__ == "__main__":
    main()
