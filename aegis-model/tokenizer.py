"""A small byte-pair-encoding tokenizer, trained on A.E.G.I.S.'s own corpus.

Words are split into characters, the last one marked with "</w>", and the most
frequent adjacent pair is merged repeatedly. Encoding applies the learned merges by
rank, lowest first. src/components/Aegis/nlu/tokenizer.ts implements the same
algorithm; keep them in step.
"""

from collections import Counter

PAD, UNK, CLS = "[PAD]", "[UNK]", "[CLS]"
SPECIALS = [PAD, UNK, CLS]
EOW = "</w>"


def _symbols(word: str) -> list[str]:
    chars = list(word)
    chars[-1] = chars[-1] + EOW
    return chars


def _merge(symbols: list[str], pair: tuple[str, str]) -> list[str]:
    out, i = [], 0
    while i < len(symbols):
        if i < len(symbols) - 1 and symbols[i] == pair[0] and symbols[i + 1] == pair[1]:
            out.append(symbols[i] + symbols[i + 1])
            i += 2
        else:
            out.append(symbols[i])
            i += 1
    return out


class BPE:
    def __init__(self, vocab: list[str], merges: list[tuple[str, str]]):
        self.vocab = vocab
        self.index = {tok: i for i, tok in enumerate(vocab)}
        self.merges = merges
        self.ranks = {pair: r for r, pair in enumerate(merges)}
        self._cache: dict[str, list[str]] = {}

    @classmethod
    def train(cls, corpus_words: list[str], vocab_size: int) -> "BPE":
        freq = Counter(corpus_words)
        words = {w: _symbols(w) for w in freq}
        base = sorted({s for syms in words.values() for s in syms})
        vocab = SPECIALS + base
        merges: list[tuple[str, str]] = []
        while len(vocab) < vocab_size:
            pairs: Counter = Counter()
            for w, syms in words.items():
                for a, b in zip(syms, syms[1:]):
                    pairs[(a, b)] += freq[w]
            if not pairs:
                break
            # Ties broken alphabetically so training is deterministic.
            best = min(pairs.items(), key=lambda kv: (-kv[1], kv[0]))[0]
            if pairs[best] < 2:
                break
            merges.append(best)
            vocab.append(best[0] + best[1])
            words = {w: _merge(syms, best) for w, syms in words.items()}
        return cls(vocab, merges)

    def word_tokens(self, word: str) -> list[str]:
        if word in self._cache:
            return self._cache[word]
        symbols = _symbols(word)
        while len(symbols) > 1:
            ranked = [(self.ranks.get((a, b), 1 << 30), i) for i, (a, b) in enumerate(zip(symbols, symbols[1:]))]
            rank, _ = min(ranked)
            if rank == 1 << 30:
                break
            symbols = _merge(symbols, self.merges[rank])
        self._cache[word] = symbols
        return symbols

    def encode_words(self, words: list[str]) -> tuple[list[int], list[int]]:
        """Token ids plus, for each token, the index of the word it came from."""
        ids, owners = [], []
        for wi, w in enumerate(words):
            for tok in self.word_tokens(w):
                ids.append(self.index.get(tok, self.index[UNK]))
                owners.append(wi)
        return ids, owners
