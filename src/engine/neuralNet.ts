import { ForjaDatabase, normalizePt } from './sqliteStore';

export interface NeuralPrediction {
  label: string;
  probability: number;
}

export interface NeuralInferenceResult {
  top: NeuralPrediction;
  top3: NeuralPrediction[];
  architecture: string;
  hiddenSize: number;
  h1Size: number;
  h2Size: number;
  totalParams: number;
  valAccuracy: number;
  activeFeatures: number;
  elapsedMs: number;
}

// Hash FNV-1a idêntico ao treinador scripts/db_data/neural_trainer.mjs
function hashToken(str: string, buckets: number): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) % buckets;
}

function featurizeSparse(
  text: string,
  buckets: number
): { indices: Int32Array; values: Float32Array; activeFeatures: number } {
  const acc = new Map<number, number>();
  const add = (key: string, val: number) => {
    const idx = hashToken(key, buckets);
    acc.set(idx, (acc.get(idx) ?? 0) + val);
  };

  const norm = normalizePt(text);
  const clean = norm.replace(/[^a-z0-9+\-*/%^().\s]/g, ' ');
  const words = clean.split(/\s+/).filter(Boolean);

  if (/\d/.test(text)) add('__HAS_DIGIT__', 2.4);
  if (/[+\-*/×÷^%=]/.test(text) && /\d/.test(text)) add('__HAS_MATH_OP__', 3.2);
  if (/\?/.test(text)) add('__HAS_QMARK__', 1.5);
  if (/!/.test(text)) add('__HAS_EXCLAIM__', 0.7);
  if (/["“”']/.test(text)) add('__HAS_QUOTE__', 1.5);
  if (/:/.test(text)) add('__HAS_COLON__', 1.4);
  if (words.length <= 2) add('__LEN_SHORT__', 1.0);
  else if (words.length <= 5) add('__LEN_MED__', 0.5);
  else add('__LEN_LONG__', 0.6);

  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    add(`w:${w}`, 1.9);
    if (i === 0) add(`w0:${w}`, 1.6);
    if (i === words.length - 1) add(`wlast:${w}`, 0.9);
    if (i === 0 && i + 1 < words.length) add(`w01:${w}_${words[i + 1]}`, 2.0);
    if (i + 1 < words.length) add(`bg:${w}_${words[i + 1]}`, 2.1);
    if (i + 2 < words.length) {
      add(`tg:${w}_${words[i + 1]}_${words[i + 2]}`, 1.4);
      add(`sg:${w}_${words[i + 2]}`, 1.2);
    }
    const padded = `<${w}>`;
    if (w.length >= 3) {
      for (let j = 0; j <= padded.length - 3; j++) {
        add(`c3:${padded.slice(j, j + 3)}`, 0.34);
      }
    }
    if (w.length >= 4) {
      for (let j = 0; j <= padded.length - 4; j++) {
        add(`c4:${padded.slice(j, j + 4)}`, 0.28);
      }
    }
  }

  let sq = 0;
  for (const v of acc.values()) sq += v * v;
  const inv = sq > 0 ? 1 / Math.sqrt(sq) : 1;

  const indices = new Int32Array(acc.size);
  const values = new Float32Array(acc.size);
  let k = 0;
  for (const [idx, v] of acc.entries()) {
    indices[k] = idx;
    values[k] = v * inv;
    k++;
  }
  return { indices, values, activeFeatures: acc.size };
}

function blobToInt8(raw: unknown): Int8Array<ArrayBuffer> {
  if (raw instanceof Uint8Array) {
    const ab = new ArrayBuffer(raw.byteLength);
    new Uint8Array(ab).set(raw);
    return new Int8Array(ab);
  }
  return new Int8Array(0);
}

function blobToFloat32(raw: unknown): Float32Array<ArrayBuffer> {
  if (raw instanceof Uint8Array) {
    const ab = new ArrayBuffer(raw.byteLength);
    new Uint8Array(ab).set(raw);
    return new Float32Array(ab, 0, Math.floor(ab.byteLength / 4));
  }
  return new Float32Array(0);
}

class LocalNeuralNetwork {
  private loaded = false;
  private architecture = 'Deep-MLP-3Layer';
  private buckets = 4096;
  private h1Size = 256;
  private h2Size = 128;
  private numClasses = 0;
  private totalParams = 0;
  private valAccuracy = 0;
  private isInt8 = false;
  private s1 = 1;
  private s2 = 1;
  private s3 = 1;
  private labels: string[] = [];
  private W1q = new Int8Array(0);
  private W2q = new Int8Array(0);
  private W3q = new Int8Array(0);
  private b1 = new Float32Array(0);
  private b2 = new Float32Array(0);
  private b3 = new Float32Array(0);

  reset(): void {
    this.loaded = false;
    this.numClasses = 0;
    this.labels = [];
    this.W1q = new Int8Array(0);
    this.W2q = new Int8Array(0);
    this.W3q = new Int8Array(0);
    this.b1 = new Float32Array(0);
    this.b2 = new Float32Array(0);
    this.b3 = new Float32Array(0);
  }

  loadFromDb(db: ForjaDatabase): boolean {
    if (this.loaded && this.numClasses > 0) return true;
    try {
      const cfgRows = db.queryRows<{ key: string; value: string }>('SELECT key, value FROM nn_config');
      const cfg = new Map(cfgRows.map((r) => [r.key, r.value]));
      const buckets = Number(cfg.get('buckets') || 4096);
      const h1Size = Number(cfg.get('h1_size') || cfg.get('hidden_size') || 256);
      const h2Size = Number(cfg.get('h2_size') || 128);
      const labels = JSON.parse(cfg.get('labels_json') || '[]') as string[];
      const quant = cfg.get('quantization') || '';
      const scales = JSON.parse(cfg.get('scales_json') || '{}') as { W1?: number; W2?: number; W3?: number };

      const wRows = db.queryRows<{ layer_name: string; data_blob: Uint8Array }>(
        'SELECT layer_name, data_blob FROM nn_weights'
      );
      const rawMap = new Map(wRows.map((r) => [r.layer_name, r.data_blob]));

      const rW1 = rawMap.get('W1');
      const rb1 = rawMap.get('b1');
      const rW2 = rawMap.get('W2');
      const rb2 = rawMap.get('b2');
      const rW3 = rawMap.get('W3');
      const rb3 = rawMap.get('b3');

      if (!rW1 || !rb1 || !rW2 || !rb2 || !rW3 || !rb3 || !labels.length || quant !== 'int8-symmetric') {
        return false;
      }

      this.architecture = cfg.get('architecture') || 'Deep-MLP-3Layer (32768→608→256→32 · Int8 · Momentum+Cosine)';
      this.buckets = buckets;
      this.h1Size = h1Size;
      this.h2Size = h2Size;
      this.numClasses = labels.length;
      this.labels = labels;
      this.isInt8 = true;
      this.s1 = Number(scales.W1 || 1);
      this.s2 = Number(scales.W2 || 1);
      this.s3 = Number(scales.W3 || 1);
      this.W1q = blobToInt8(rW1);
      this.W2q = blobToInt8(rW2);
      this.W3q = blobToInt8(rW3);
      this.b1 = blobToFloat32(rb1);
      this.b2 = blobToFloat32(rb2);
      this.b3 = blobToFloat32(rb3);
      this.totalParams =
        Number(cfg.get('total_params')) ||
        this.W1q.length + this.b1.length + this.W2q.length + this.b2.length + this.W3q.length + this.b3.length;
      this.valAccuracy = Number(cfg.get('val_accuracy') || 0);
      this.loaded = true;
      return true;
    } catch {
      return false;
    }
  }

  predict(db: ForjaDatabase, text: string): NeuralInferenceResult | null {
    if (!this.loadFromDb(db) || !this.isInt8) return null;
    const t0 = performance.now();
    const { indices, values, activeFeatures } = featurizeSparse(text, this.buckets);

    const h1 = new Float32Array(this.h1Size);
    const h2 = new Float32Array(this.h2Size);
    const logits = new Float32Array(this.numClasses);

    // Camada 1 esparsa + dequantização Int8 + ReLU
    for (let j = 0; j < this.h1Size; j++) h1[j] = this.b1[j];
    for (let k = 0; k < indices.length; k++) {
      const xv = values[k] * this.s1;
      const row = indices[k] * this.h1Size;
      for (let j = 0; j < this.h1Size; j++) {
        h1[j] += xv * this.W1q[row + j];
      }
    }
    for (let j = 0; j < this.h1Size; j++) if (h1[j] < 0) h1[j] = 0;

    // Camada 2 (256 → 128) + ReLU
    for (let j = 0; j < this.h2Size; j++) h2[j] = this.b2[j];
    for (let i = 0; i < this.h1Size; i++) {
      const hi = h1[i];
      if (hi === 0) continue;
      const scaled = hi * this.s2;
      const row = i * this.h2Size;
      for (let j = 0; j < this.h2Size; j++) {
        h2[j] += scaled * this.W2q[row + j];
      }
    }
    for (let j = 0; j < this.h2Size; j++) if (h2[j] < 0) h2[j] = 0;

    // Camada 3 (128 → 16) + Softmax estável
    let maxL = -Infinity;
    for (let c = 0; c < this.numClasses; c++) logits[c] = this.b3[c];
    for (let j = 0; j < this.h2Size; j++) {
      const hj = h2[j];
      if (hj === 0) continue;
      const scaled = hj * this.s3;
      const row = j * this.numClasses;
      for (let c = 0; c < this.numClasses; c++) {
        logits[c] += scaled * this.W3q[row + c];
      }
    }
    for (let c = 0; c < this.numClasses; c++) {
      if (logits[c] > maxL) maxL = logits[c];
    }

    const probs = new Float32Array(this.numClasses);
    let expSum = 0;
    for (let c = 0; c < this.numClasses; c++) {
      const e = Math.exp(logits[c] - maxL);
      probs[c] = e;
      expSum += e;
    }

    const ranked: NeuralPrediction[] = [];
    for (let c = 0; c < this.numClasses; c++) {
      ranked.push({
        label: this.labels[c],
        probability: Number((probs[c] / expSum).toFixed(4)),
      });
    }
    ranked.sort((a, b) => b.probability - a.probability);

    return {
      top: ranked[0],
      top3: ranked.slice(0, 3),
      architecture: this.architecture,
      hiddenSize: this.h1Size,
      h1Size: this.h1Size,
      h2Size: this.h2Size,
      totalParams: this.totalParams,
      valAccuracy: this.valAccuracy,
      activeFeatures,
      elapsedMs: Number((performance.now() - t0).toFixed(2)),
    };
  }
}

export const localNN = new LocalNeuralNetwork();
