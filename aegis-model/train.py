"""Trains the tokenizer and the encoder on data/train.jsonl (CPU, a few minutes)."""

import json
import random
import time

import torch
from torch.nn import functional as F

from common import TAGS, encode, save, token_tags
from intents import ENTITIES
from model import AegisEncoder
from normalize import words as to_words
from tokenizer import BPE

SEED = 7
VOCAB = 1500
EPOCHS = 30
BATCH = 128
LR = 2e-3
PATIENCE = 5


def batches(rows, size, shuffle, rng):
    order = list(range(len(rows)))
    if shuffle:
        rng.shuffle(order)
    for i in range(0, len(order), size):
        chunk = [rows[j] for j in order[i : i + size]]
        n = max(len(r[0]) for r in chunk)
        ids = torch.zeros(len(chunk), n, dtype=torch.long)
        mask = torch.zeros(len(chunk), n, dtype=torch.bool)
        tags = torch.full((len(chunk), n), -100, dtype=torch.long)
        intents = torch.tensor([r[2] for r in chunk])
        for k, (tok, tg, _) in enumerate(chunk):
            ids[k, : len(tok)] = torch.tensor(tok)
            mask[k, : len(tok)] = True
            tags[k, : len(tg)] = torch.tensor(tg)
        yield ids, mask, tags, intents


def main():
    rng = random.Random(SEED)
    torch.manual_seed(SEED)
    data = [json.loads(l) for l in open("data/train.jsonl", encoding="utf-8")]
    intents = sorted({ex["intent"] for ex in data})

    # The tokenizer sees the training sentences plus every alias, so names stay whole.
    corpus = [w for ex in data for w in ex["words"]]
    corpus += [w for aliases in ENTITIES.values() for group in aliases.values() for a in group for w in to_words(a)] * 20
    t0 = time.time()
    bpe = BPE.train(corpus, VOCAB)
    print(f"tokenizer: {len(bpe.vocab)} tokens, {len(bpe.merges)} merges ({time.time() - t0:.0f}s)")

    rows = []
    for ex in data:
        ids, owners = encode(bpe, ex["words"])
        rows.append((ids, token_tags(owners, ex["tags"]), intents.index(ex["intent"])))
    split = int(len(rows) * 0.92)
    train_rows, val_rows = rows[:split], rows[split:]

    model = AegisEncoder(len(bpe.vocab), len(intents), len(TAGS))
    params = sum(p.numel() for p in model.parameters())
    print(f"model: {params:,} parameters")
    opt = torch.optim.AdamW(model.parameters(), lr=LR, weight_decay=0.01)
    steps = EPOCHS * ((len(train_rows) + BATCH - 1) // BATCH)
    sched = torch.optim.lr_scheduler.OneCycleLR(opt, max_lr=LR, total_steps=steps, pct_start=0.1)

    best, best_state, stale = -1.0, None, 0
    for epoch in range(EPOCHS):
        model.train()
        t0, total = time.time(), 0.0
        for ids, mask, tags, y in batches(train_rows, BATCH, True, rng):
            intent_logits, tag_logits, _ = model(ids, mask)
            loss = F.cross_entropy(intent_logits, y, label_smoothing=0.1)
            loss = loss + F.cross_entropy(tag_logits.reshape(-1, len(TAGS)), tags.reshape(-1), ignore_index=-100)
            opt.zero_grad()
            loss.backward()
            torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)
            opt.step()
            sched.step()
            total += loss.item()

        model.eval()
        hit = n = tag_hit = tag_n = 0
        with torch.no_grad():
            for ids, mask, tags, y in batches(val_rows, 512, False, rng):
                intent_logits, tag_logits, _ = model(ids, mask)
                hit += (intent_logits.argmax(-1) == y).sum().item()
                n += len(y)
                valid = tags != -100
                tag_hit += ((tag_logits.argmax(-1) == tags) & valid).sum().item()
                tag_n += valid.sum().item()
        acc, tag_acc = hit / n, tag_hit / tag_n
        print(f"epoch {epoch + 1:2d}  loss {total:8.1f}  val intent {acc:.4f}  val tags {tag_acc:.4f}  ({time.time() - t0:.0f}s)")
        score = acc + tag_acc
        if score > best:
            best, best_state, stale = score, {k: v.clone() for k, v in model.state_dict().items()}, 0
        else:
            stale += 1
            if stale >= PATIENCE:
                print("early stop")
                break

    model.load_state_dict(best_state)
    save(model, bpe, intents, {"params": params})
    print("saved artifacts/")


if __name__ == "__main__":
    main()
