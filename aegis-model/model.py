"""A miniature BERT-style encoder with two heads.

[CLS] + up to MAX_LEN BPE tokens → token + learned position embeddings → N pre-LN
transformer blocks → intent logits (from [CLS]) and BIO entity logits (per token).

Everything here is deliberately plain (no fused kernels, tanh-approximated GELU) so
src/components/Aegis/nlu/transformer.ts can reproduce it exactly.
"""

import math

import torch
from torch import nn
from torch.nn import functional as F

MAX_LEN = 32


class Block(nn.Module):
    def __init__(self, d: int, heads: int, ff: int, dropout: float):
        super().__init__()
        self.heads = heads
        self.ln1 = nn.LayerNorm(d)
        self.qkv = nn.Linear(d, 3 * d)
        self.proj = nn.Linear(d, d)
        self.ln2 = nn.LayerNorm(d)
        self.fc1 = nn.Linear(d, ff)
        self.fc2 = nn.Linear(ff, d)
        self.drop = nn.Dropout(dropout)

    def forward(self, x: torch.Tensor, mask: torch.Tensor) -> tuple[torch.Tensor, torch.Tensor]:
        b, n, d = x.shape
        h = self.heads
        q, k, v = self.qkv(self.ln1(x)).split(d, dim=-1)
        q = q.view(b, n, h, d // h).transpose(1, 2)
        k = k.view(b, n, h, d // h).transpose(1, 2)
        v = v.view(b, n, h, d // h).transpose(1, 2)
        scores = q @ k.transpose(-2, -1) / math.sqrt(d // h)
        scores = scores.masked_fill(~mask[:, None, None, :], float("-inf"))
        attn = scores.softmax(dim=-1)
        out = (self.drop(attn) @ v).transpose(1, 2).reshape(b, n, d)
        x = x + self.drop(self.proj(out))
        x = x + self.drop(self.fc2(F.gelu(self.fc1(self.ln2(x)), approximate="tanh")))
        return x, attn


class AegisEncoder(nn.Module):
    def __init__(self, vocab: int, intents: int, tags: int, d: int = 96, heads: int = 4, layers: int = 3, ff: int = 192, dropout: float = 0.1):
        super().__init__()
        self.config = dict(vocab=vocab, intents=intents, tags=tags, d=d, heads=heads, layers=layers, ff=ff, max_len=MAX_LEN + 1)
        self.tok = nn.Embedding(vocab, d)
        self.pos = nn.Embedding(MAX_LEN + 1, d)
        self.blocks = nn.ModuleList(Block(d, heads, ff, dropout) for _ in range(layers))
        self.ln = nn.LayerNorm(d)
        self.intent_head = nn.Linear(d, intents)
        self.tag_head = nn.Linear(d, tags)
        self.drop = nn.Dropout(dropout)

    def forward(self, ids: torch.Tensor, mask: torch.Tensor):
        pos = torch.arange(ids.shape[1], device=ids.device)
        x = self.drop(self.tok(ids) + self.pos(pos)[None])
        attn = None
        for block in self.blocks:
            x, attn = block(x, mask)
        x = self.ln(x)
        return self.intent_head(x[:, 0]), self.tag_head(x), attn
