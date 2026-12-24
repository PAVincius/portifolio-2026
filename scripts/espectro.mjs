// Calcula o desenho do espectro de cada idioma e grava src/assets/voz/<idioma>.json. Precisa do ffmpeg.
// uso: node scripts/espectro.mjs            lê src/voz/<idioma>-agente.mp3 e -cliente.mp3
import { execFileSync } from 'node:child_process'; import { writeFileSync } from 'node:fs';
const src = new URL('../src/', import.meta.url).pathname, SR = 22050, BANDS = 14;
function fft(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = -2 * Math.PI / len, wr = Math.cos(ang), wi = Math.sin(ang);
    for (let i = 0; i < n; i += len) {
      let cr = 1, ci = 0;
      for (let k = 0; k < len / 2; k++) {
        const a = i + k, b = a + len / 2, xr = re[b] * cr - im[b] * ci, xi = re[b] * ci + im[b] * cr;
        re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi;
        const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t;
      }
    }
  }
}
/* amostras -> energia em dB por quadro de 20 ms e por faixa. As faixas vão de 110 Hz a 7 kHz, seis oitavas em BANDS linhas. */
function bands(x, sr) {
  const N = 1024, hop = Math.round(sr * .02), frames = Math.ceil(x.length / hop), out = new Float32Array(frames * BANDS);
  const re = new Float32Array(N), im = new Float32Array(N), win = Float32Array.from({ length: N }, (_, i) => .5 - .5 * Math.cos(2 * Math.PI * i / N));
  const edge = Array.from({ length: BANDS + 1 }, (_, b) => Math.round(110 * 2 ** (b * 6 / BANDS) * N / sr));
  for (let f = 0; f < frames; f++) {
    for (let i = 0, k = f * hop - N / 2; i < N; i++, k++) { re[i] = k >= 0 && k < x.length ? x[k] * win[i] : 0; im[i] = 0; }
    fft(re, im);
    for (let b = 0; b < BANDS; b++) {
      let p = 0;
      for (let i = edge[b]; i < Math.max(edge[b] + 1, edge[b + 1]); i++) p += re[i] * re[i] + im[i] * im[i];
      out[f * BANDS + b] = 10 * Math.log10(p + 1e-12);
    }
  }
  return out;
}

const ler = f => { const b = execFileSync('ffmpeg', ['-v', 'error', '-i', f, '-f', 'f32le', '-ac', '1', '-ar', String(SR), '-'], { maxBuffer: 1 << 28 }); return new Float32Array(b.buffer, b.byteOffset, b.length >> 2); };
for (const l of ['pt', 'en', 'es']) {
  const duas = ['agente', 'cliente'].map(q => bands(ler(`${src}voz/${l}-${q}.mp3`), SR));
  let topo = -Infinity;
  for (const d of duas) for (const v of d) if (v > topo) topo = v;
  // os 42 dB mais fortes viram um dígito de 0 a f
  const vozes = duas.map(d => Array.from(d, v => Math.round(Math.min(1, Math.max(0, (v - topo + 42) / 42)) * 15).toString(16)).join(''));
  const json = JSON.stringify({ faixas: BANDS, passo: .02, vozes });
  writeFileSync(`${src}assets/voz/${l}.json`, json); console.log(l, (json.length / 1000).toFixed(1) + ' kB');
}
