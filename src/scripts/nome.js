import { BRANCO, ERRO, calm, cleanup, hear, rand } from './base.js';

/* ---------- alfabeto de pixels do nome ---------- */
const GLYPHS = {
  V: ['', '', '10001', '10001', '10001', '10001', '10001', '01010', '00100'],
  I: ['', '', '111', '010', '010', '010', '010', '010', '111'],
  'Í': ['001', '010', '000', '111', '010', '010', '010', '010', '111'],
  N: ['', '', '10001', '11001', '11001', '10101', '10011', '10011', '10001'],
  C: ['', '', '01110', '10001', '10000', '10000', '10000', '10001', '01110'],
  U: ['', '', '10001', '10001', '10001', '10001', '10001', '10001', '01110'],
  'Ú': ['00010', '00100', '00000', '10001', '10001', '10001', '10001', '10001', '01110'],
  S: ['', '', '01111', '10000', '10000', '01110', '00001', '00001', '11110'],
  A: ['', '', '01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  R: ['', '', '11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  J: ['', '', '00001', '00001', '00001', '00001', '00001', '10001', '01110'],
  O: ['', '', '01110', '10001', '10001', '10001', '10001', '10001', '01110'],
};
const COLS = 41, ROWS = 19;

function bitmap() {
  const on = new Uint8Array(COLS * ROWS);
  ['VINÍCIUS', 'ARAÚJO'].forEach((word, line) => {
    let x = 0;
    for (const ch of word) {
      const g = GLYPHS[ch], w = g[g.length - 1].length;
      g.forEach((row, y) => [...row].forEach((v, i) => { if (v === '1') on[(y + line * 10) * COLS + x + i] = 1; }));
      x += w + 1;
    }
  });
  return on;
}

/* O nome é um conjunto de casos: pixels errados ficam coral até serem corrigidos. */
export function wordmark(cv) {
  /* Entrada: a verificação passa da esquerda para a direita. Antes dela o pixel é incerto (claro e menor),
     depois fica branco. Alguns saem errados (coral) e são corrigidos logo em seguida. O ponteiro quebra pixels do mesmo jeito. */
  const on = bitmap(), n = on.length, ctx = cv.getContext('2d');
  const seen = new Float64Array(n), born = new Float64Array(n), fix = new Float64Array(n), maybe = new Uint8Array(n);
  const UNSURE = 'rgba(255,255,255,.36)', POP = 130, MEND = 170, out3 = u => 1 - (1 - u) ** 3;
  let W = 0, H = 0, raf = 0, until = 0, sweep = 0;
  const draw = now => {
    raf = 0;
    ctx.clearRect(0, 0, W, H);
    for (let k = 0; k < n; k++) {
      const g = on[k], wrong = born[k] && now >= born[k] && now < fix[k], mend = fix[k] && now >= fix[k] ? now - fix[k] : MEND;
      if (!g && !wrong && mend >= MEND && !(maybe[k] && now < seen[k])) continue;
      const c = k % COLS, r = (k / COLS) | 0, x = Math.round(c * W / COLS), y = Math.round(r * H / ROWS);
      const w = Math.round((c + 1) * W / COLS) - x, h = Math.round((r + 1) * H / ROWS) - y;
      const sq = (f, color) => { const dx = Math.round(w * (1 - f) / 2), dy = Math.round(h * (1 - f) / 2); ctx.fillStyle = color; ctx.fillRect(x + dx, y + dy, w - 2 * dx, h - 2 * dy); };
      if (now < seen[k]) sq(g ? .6 : .32, UNSURE);
      else if (wrong) { const u = out3(Math.min(1, (now - born[k]) / POP)); sq(g ? .6 + .4 * u : u, ERRO); }
      else if (mend < MEND) { const u = out3(mend / MEND); if (g) { sq(1, ERRO); sq(u, BRANCO); } else sq(1 - u, ERRO); }
      else sq(now - seen[k] < POP ? .6 + .4 * out3((now - seen[k]) / POP) : 1, BRANCO);
    }
    if (now < until) raf = requestAnimationFrame(draw);
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(draw); };
  const size = () => {
    const d = Math.min(devicePixelRatio || 1, 3), b = cv.getBoundingClientRect();
    W = cv.width = Math.round(b.width * d); H = cv.height = Math.round(b.height * d);
    cancelAnimationFrame(raf);
    draw(performance.now());
  };
  if (!calm.matches) {
    // a mesma sequência toda vez: a entrada é ensaiada, não sorteada
    const rnd = rand(11), t0 = performance.now() + 140, span = COLS + ROWS * .35;
    for (let k = 0; k < n; k++) {
      seen[k] = t0 + (k % COLS + ((k / COLS) | 0) * .35) / span * 900;
      if (!on[k]) maybe[k] = rnd() < .045 ? 1 : 0;
      if (rnd() < (on[k] ? .07 : .012)) { born[k] = seen[k]; fix[k] = seen[k] + 380 + rnd() * 700; }
    }
    sweep = t0 + 900; until = sweep + 1080 + MEND + 40;
  }
  const hit = e => {
    const now = performance.now();
    if (calm.matches || now < sweep) return;
    const b = cv.getBoundingClientRect(), cx = (e.clientX - b.left) / b.width * COLS, cy = (e.clientY - b.top) / b.height * ROWS;
    for (let r = Math.max(0, Math.floor(cy - 3)); r < Math.min(ROWS, cy + 3); r++) for (let c = Math.max(0, Math.floor(cx - 3)); c < Math.min(COLS, cx + 3); c++) {
      const d = Math.hypot(c + .5 - cx, r + .5 - cy), k = r * COLS + c;
      if (d >= 2.4 || now < fix[k] + MEND || Math.random() >= (on[k] ? .5 : .07)) continue;
      born[k] = now + d * 22; fix[k] = born[k] + 300 + d * 110 + Math.random() * 380;
      until = Math.max(until, fix[k] + MEND + 40);
    }
    kick();
  };
  hear(cv, 'pointermove', hit);
  hear(cv, 'pointerdown', hit);
  const ro = new ResizeObserver(size);
  ro.observe(cv);
  cleanup.push(() => { ro.disconnect(); cancelAnimationFrame(raf); });
}
