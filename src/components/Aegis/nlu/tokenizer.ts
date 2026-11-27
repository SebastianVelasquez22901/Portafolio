// Port of aegis-model/tokenizer.py (encoding only; training happens in Python).
const EOW = '</w>';
const SEP = '\u0001';

export class BPE {
  private index: Map<string, number>;
  private ranks: Map<string, number>;
  private merges: [string, string][];
  private cache = new Map<string, string[]>();
  readonly vocab: string[];
  readonly unk: number;
  readonly cls: number;

  constructor(vocab: string[], merges: [string, string][]) {
    this.vocab = vocab;
    this.merges = merges;
    this.index = new Map(vocab.map((tok, i) => [tok, i]));
    this.ranks = new Map(merges.map(([a, b], r) => [a + SEP + b, r]));
    this.unk = this.index.get('[UNK]') ?? 1;
    this.cls = this.index.get('[CLS]') ?? 2;
  }

  private static merge(symbols: string[], a: string, b: string): string[] {
    const out: string[] = [];
    for (let i = 0; i < symbols.length; ) {
      if (i < symbols.length - 1 && symbols[i] === a && symbols[i + 1] === b) {
        out.push(a + b);
        i += 2;
      } else {
        out.push(symbols[i]);
        i += 1;
      }
    }
    return out;
  }

  wordTokens(word: string): string[] {
    const cached = this.cache.get(word);
    if (cached) return cached;
    let symbols = [...word];
    symbols[symbols.length - 1] += EOW;
    while (symbols.length > 1) {
      let best = Infinity;
      for (let i = 0; i < symbols.length - 1; i += 1) {
        const r = this.ranks.get(symbols[i] + SEP + symbols[i + 1]);
        if (r !== undefined && r < best) best = r;
      }
      if (best === Infinity) break;
      const [a, b] = this.merges[best];
      symbols = BPE.merge(symbols, a, b);
    }
    this.cache.set(word, symbols);
    return symbols;
  }

  // Token ids plus, for each token, the index of the word it came from.
  encodeWords(ws: string[]): { ids: number[]; owners: number[]; pieces: string[] } {
    const ids: number[] = [];
    const owners: number[] = [];
    const pieces: string[] = [];
    ws.forEach((w, wi) => {
      for (const tok of this.wordTokens(w)) {
        ids.push(this.index.get(tok) ?? this.unk);
        owners.push(wi);
        pieces.push(tok);
      }
    });
    return { ids, owners, pieces };
  }
}
