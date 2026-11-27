// The forward pass of aegis-model/model.py, written out by hand: embeddings, pre-LN
// blocks with multi-head self-attention, tanh-GELU feed-forward, two heads. No
// libraries; a sentence is at most 33 positions, so plain loops take a few ms.

export interface Config {
  vocab: number;
  intents: number;
  tags: number;
  d: number;
  heads: number;
  layers: number;
  ff: number;
  max_len: number;
}

export type Tensors = Map<string, Float32Array>;

export interface Forward {
  intentLogits: Float32Array;
  tagLogits: Float32Array[];
  // Attention paid by [CLS] to every position in the last layer, averaged over heads.
  clsAttention: Float32Array;
}

// y[n×out] = x[n×in] · Wᵀ + b, with W stored row-major as [out×in].
function linear(x: Float32Array, n: number, inDim: number, w: Float32Array, b: Float32Array, outDim: number) {
  const y = new Float32Array(n * outDim);
  for (let i = 0; i < n; i += 1) {
    const xo = i * inDim;
    for (let o = 0; o < outDim; o += 1) {
      const wo = o * inDim;
      let s = b[o];
      for (let k = 0; k < inDim; k += 1) s += x[xo + k] * w[wo + k];
      y[i * outDim + o] = s;
    }
  }
  return y;
}

function layerNorm(x: Float32Array, n: number, d: number, g: Float32Array, b: Float32Array) {
  const y = new Float32Array(n * d);
  for (let i = 0; i < n; i += 1) {
    const o = i * d;
    let mean = 0;
    for (let k = 0; k < d; k += 1) mean += x[o + k];
    mean /= d;
    let v = 0;
    for (let k = 0; k < d; k += 1) v += (x[o + k] - mean) ** 2;
    const inv = 1 / Math.sqrt(v / d + 1e-5);
    for (let k = 0; k < d; k += 1) y[o + k] = (x[o + k] - mean) * inv * g[k] + b[k];
  }
  return y;
}

const GELU_C = Math.sqrt(2 / Math.PI);
const gelu = (x: number) => 0.5 * x * (1 + Math.tanh(GELU_C * (x + 0.044715 * x * x * x)));

export function forward(ids: number[], c: Config, t: Tensors): Forward {
  const T = (name: string) => {
    const v = t.get(name);
    if (!v) throw new Error(`missing tensor ${name}`);
    return v;
  };
  const n = ids.length;
  const { d, heads } = c;
  const dh = d / heads;

  let x = new Float32Array(n * d);
  const tok = T('tok.weight');
  const pos = T('pos.weight');
  for (let i = 0; i < n; i += 1) {
    for (let k = 0; k < d; k += 1) x[i * d + k] = tok[ids[i] * d + k] + pos[i * d + k];
  }

  const clsAttention = new Float32Array(n);
  for (let l = 0; l < c.layers; l += 1) {
    const p = `blocks.${l}.`;
    const h1 = layerNorm(x, n, d, T(p + 'ln1.weight'), T(p + 'ln1.bias'));
    const qkv = linear(h1, n, d, T(p + 'qkv.weight'), T(p + 'qkv.bias'), 3 * d);
    const attnOut = new Float32Array(n * d);
    const scores = new Float32Array(n);
    const scale = 1 / Math.sqrt(dh);
    if (l === c.layers - 1) clsAttention.fill(0);

    for (let h = 0; h < heads; h += 1) {
      for (let i = 0; i < n; i += 1) {
        let max = -Infinity;
        for (let j = 0; j < n; j += 1) {
          let s = 0;
          for (let k = 0; k < dh; k += 1) s += qkv[i * 3 * d + h * dh + k] * qkv[j * 3 * d + d + h * dh + k];
          scores[j] = s * scale;
          if (scores[j] > max) max = scores[j];
        }
        let sum = 0;
        for (let j = 0; j < n; j += 1) {
          scores[j] = Math.exp(scores[j] - max);
          sum += scores[j];
        }
        for (let j = 0; j < n; j += 1) {
          const a = scores[j] / sum;
          if (i === 0 && l === c.layers - 1) clsAttention[j] += a / heads;
          for (let k = 0; k < dh; k += 1) attnOut[i * d + h * dh + k] += a * qkv[j * 3 * d + 2 * d + h * dh + k];
        }
      }
    }

    const proj = linear(attnOut, n, d, T(p + 'proj.weight'), T(p + 'proj.bias'), d);
    for (let k = 0; k < x.length; k += 1) x[k] += proj[k];

    const h2 = layerNorm(x, n, d, T(p + 'ln2.weight'), T(p + 'ln2.bias'));
    const f1 = linear(h2, n, d, T(p + 'fc1.weight'), T(p + 'fc1.bias'), c.ff);
    for (let k = 0; k < f1.length; k += 1) f1[k] = gelu(f1[k]);
    const f2 = linear(f1, n, c.ff, T(p + 'fc2.weight'), T(p + 'fc2.bias'), d);
    const next = new Float32Array(x.length);
    for (let k = 0; k < x.length; k += 1) next[k] = x[k] + f2[k];
    x = next;
  }

  const out = layerNorm(x, n, d, T('ln.weight'), T('ln.bias'));
  const intentLogits = linear(out.subarray(0, d), 1, d, T('intent_head.weight'), T('intent_head.bias'), c.intents);
  const allTags = linear(out, n, d, T('tag_head.weight'), T('tag_head.bias'), c.tags);
  const tagLogits = Array.from({ length: n }, (_, i) => allTags.subarray(i * c.tags, (i + 1) * c.tags));
  return { intentLogits, tagLogits, clsAttention };
}
