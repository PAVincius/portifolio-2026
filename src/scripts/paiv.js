import { calm, cleanup, hear } from './base.js';

/* ---------- PAiV: o logo abre, ganha um quadradinho por problema resolvido e fecha ----------
   Posição 0 é o logo. Depois, cada etapa tem três fases: entrou (amarelo), quebrou (vermelho), resolveu (verde).
   Para mexer no roteiro: textos em #steps no template; quem entra, quebra e conserta em STAGES. */
export function signature(pt) {
  const L10 = (a, b) => pt ? a : b;
  const box = document.getElementById('paiv'), svg = document.getElementById('sign'), jump = document.getElementById('jump');
  const run = box.querySelector('.run'), stage = box.querySelector('.stage'), items = [...document.querySelectorAll('#steps > li')];
  box.classList.add('on');

  // hot: ficam amarelos ao entrar; bad: quebram; fix: entram já resolvendo
  const STAGES = [null,
    { name: 'Chatbot', hot: ['llm'], bad: ['llm'], fix: [], off: ['I1', 'I2'], stuck: true },
    { name: 'RAG', hot: ['docs', 'sem'], bad: ['sem'], fix: ['rw', 'kw', 'rr'], off: ['I1', 'I2'] },
    { name: L10('Custo', 'Cost'), hot: ['llm'], bad: ['llm'], fix: ['cache'], off: ['I1', 'I2'] },
    { name: 'Evals', hot: ['ev'], bad: ['ev'], fix: ['self'], off: ['I2'] },
    { name: L10('Ações', 'Actions'), hot: ['mcp'], bad: ['mcp'], fix: ['appr'], off: ['M'] },
    { name: 'Compliance', hot: ['docs', 'llm'], bad: ['docs', 'llm'], fix: ['local', 'guard'], off: ['I1', 'I2'] },
    { name: L10('Aprendizado', 'Learning'), hot: ['data', 'ft'], bad: ['data', 'ft'], fix: ['mlf'], off: ['F'] },
    { name: L10('Nuvem', 'Cloud'), hot: [], bad: [], fix: [], off: ['A', 'B', 'I1', 'I2', 'K', 'D', 'M', 'O', 'S', 'F'] },
  ];
  const N = STAGES.length - 1, LAST = N * 3 + 1;
  // nome; no computador: x, y, rótulo (dx, dy, âncora); no celular: idem
  const NODES = {
    llm: ['LLM', 690, 200, -26, 38, 'end', 150, 250, 20, 5, 'start'],
    docs: [L10('Documentos', 'Documents'), 365, 325, 0, 40, 'middle', 300, 150, 0, 32, 'middle'],
    sem: [L10('Busca por sentido', 'Semantic search'), 365, 260, 26, 26, 'start', 215, 150, 12, -20, 'start'],
    kw: [L10('Busca por palavra', 'Keyword search'), 365, 140, 0, -28, 'middle', 85, 150, -25, 40, 'middle'],
    rw: ['Query rewriting', 195, 200, 48, 40, 'end', 150, 100, -20, 5, 'end'],
    rr: ['Reranking', 545, 200, -4, 40, 'middle', 150, 200, 20, 5, 'start'],
    cache: ['Cache', 365, 30, 28, 34, 'start', 26, 215, 20, 5, 'start'],
    ev: ['Evals', 850, 200, 0, 40, 'middle', 150, 300, 20, 5, 'start'],
    self: [L10('Autocorreção', 'Self-correction'), 770, 110, 0, -28, 'middle', 82, 292, 0, 32, 'middle'],
    mcp: [L10('Ações via MCP', 'MCP actions'), 690, 325, 0, 40, 'middle', 225, 250, 0, -20, 'middle'],
    appr: [L10('Aprovação humana', 'Human approval'), 520, 325, 0, 40, 'middle', 300, 250, 0, 32, 'middle'],
    local: [L10('Modelo local', 'Local model'), 620, 110, 0, -28, 'middle', 82, 225, 8, -20, 'middle'],
    guard: [L10('Dados mascarados', 'Masked data'), 985, 200, 0, 40, 'middle', 150, 345, 20, 5, 'start'],
    data: ['Dataset', 1136, 325, 0, 40, 'middle', 235, 420, 0, 32, 'middle'],
    ft: ['Fine-tuning', 985, 325, 0, 40, 'middle', 300, 372, -20, 5, 'end'],
    mlf: ['MLflow', 850, 325, 0, 40, 'middle', 300, 306, 0, -20, 'middle'],
  };
  const ids = Object.keys(NODES), since = {};
  STAGES.forEach((s, n) => s && (s.hot.forEach(k => since[k] ??= n * 3 - 2), s.fix.forEach(k => since[k] ??= n * 3)));
  const split = p => p < 1 ? [0, 0] : p >= LAST ? [N + 1, 0] : [Math.ceil(p / 3), (p - 1) % 3];
  const state = (k, p) => {
    if (p === 0 || p >= LAST) return p ? 'ok' : '';
    const [n, f] = split(p), s = STAGES[n];
    if (!s.hot.includes(k)) return 'ok';
    return f === 0 ? 'warn' : f === 1 ? (s.bad.includes(k) ? 'bad' : 'warn') : s.stuck ? 'bad' : 'ok';
  };

  let tall = false, wide = 1; // no celular, wide abre o desenho para os lados quando sobra largura
  const X = x => tall ? 150 + (x - 150) * wide : x;
  const spot = (id, p) => tall && id === 'sem' && p < since.kw ? [-20, 5, 'end'] : tall && id === 'llm' && p >= since.mcp ? [14, -12, 'start'] : NODES[id].slice(tall ? 8 : 3);
  /* destino de cada peça na posição p */
  function target(p) {
    const start = p === 0, end = p >= LAST, logo = start || end, [n] = split(p), o = {}, at = (...a) => a.flat();
    const k = tall ? .235 : .46, [cx, cy] = tall ? [180, 205] : [600, 205], W = 52 * k, w = tall ? 5 : 8;
    const L = (...a) => a.flatMap(([x, y]) => [cx + (x - 733.5) * k, cy + (y - 418) * k]);
    const pos = {}, here = id => p >= since[id];
    for (const id of ids) pos[id] = [X(NODES[id][tall ? 6 : 1]), NODES[id][tall ? 7 : 2]];
    const hyb = here('kw');
    if (!hyb && !tall) pos.sem = [365, 200];
    if (!hyb && tall) pos.sem = [150, 150];
    if (n === 1) pos.llm = tall ? [150, 220] : [600, 200];
    const { llm, sem, docs, kw, ev, mcp, appr, local, data, ft, mlf } = pos;
    if (logo) {
      o.P = o.V = [cx - 733.5 * k, cy - 418 * k, k, W];
      const leg = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], F0 = [447, 716], F1 = [690, 120], F2 = [932, 716], [t1, t2, t3, t4] = tall ? [.43, .77, .21, .52] : [.53, .63, .4, .51];
      o.A = L(F0, leg(F0, F1, t1), leg(F0, F1, t2), F1, leg(F1, F2, t3), leg(F1, F2, t4), F2); // pontos na mesma proporção da linha reta: as pernas abrem como dobradiça, sem quebrar
      o.B = L([602, 520], [660, 520], [718, 520], [776, 520]);
      o.I1 = L([816, 185], [924, 450.5]); o.I2 = L([924, 450.5], [1032, 716]);
      if (end) { // no logo final cada traço acaba no centro do último quadradinho, sem ponta sobrando
        const I0 = [816, 185], I9 = [1032, 716];
        o.A.splice(0, 2, ...L(leg(F0, F1, .05))); o.A.splice(-2, 2, ...L(leg(F1, F2, .95)));
        o.B = L([640, 520], [673, 520], [706, 520], [739, 520]);
        o.I1 = L(leg(I0, I9, .1), [924, 450.5]); o.I2 = L([924, 450.5], leg(I0, I9, .96));
      }
    } else if (tall) {
      o.P = [140.3, -5.5, .1, w]; o.V = [37, 360, .1, w];
      o.A = hyb ? at([150, 84], [150, 112], sem[0], 134, sem[0], 149, sem[0], 164, [150, 186], llm) : at([150, 84], [150, 112], [150, 134], [150, 149], [150, 164], [150, 186], llm);
      o.B = hyb ? at([150, 112], kw[0], 134, kw[0], 164, [150, 186]) : at([150, 112], [150, 134], [150, 164], [150, 186]);
      o.I1 = at(llm, ev); o.I2 = at(ev, [150, 382]);
    } else {
      o.P = [-14.5, 79.4, .232, w]; o.V = [874, 79.4, .232, w];
      o.A = hyb ? at([111, 200], [246, 200], [270, 140], [365, 140], [460, 140], [484, 200], llm) : at([111, 200], [246, 200], [270, 200], [365, 200], [460, 200], [484, 200], llm);
      o.B = hyb ? at([246, 200], [270, 260], [460, 260], [484, 200]) : at([246, 200], [270, 200], [460, 200], [484, 200]);
      o.I1 = at(llm, ev); o.I2 = at(ev, [1100, 200]);
    }
    const up = here('cache') && !logo, [cx0, cy0] = pos.cache;
    if (tall) o.K = up ? at([150, 92], [cx0, 122], [cx0, 338], [150, 368]) : at([150, 92], [150, 122], [150, 338], [150, 368]);
    else o.K = up ? at([135, 200], [204, cy0], [996, cy0], [1065, 200]) : at([135, 200], [204, 200], [996, 200], [1065, 200]);
    o.D = at(docs, hyb ? kw : sem);
    o.M = at(llm, here('mcp') ? mcp : llm, here('appr') ? appr : here('mcp') ? mcp : llm);
    o.O = at(llm, here('local') ? local : llm);
    const loop = here('self');
    o.S = !loop ? at(ev, ev, llm, llm) : tall ? at(ev, pos.self, pos.self, llm) : at(ev, [ev[0] - 36, 110], [llm[0] + 36, 110], llm);
    o.F = tall ? at([150, 432], [X(190), 420], data, ft, mlf, llm) : at([1136, 250], data, ft, mlf, [741, 325], llm);
    if (logo) { // fechado: tudo volta para dentro dos traços
      for (const e of ['K', 'D', 'M', 'O', 'S', 'F']) o[e] = o[e].map((_, i) => i % 2 ? cy : cx);
    }
    o.w = [logo ? (end ? w : W) : w, w];
    // quadradinhos: x, y, escala, arredondamento
    const size = tall ? 24 / 36 : 1, on = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    const A0 = [447, 716], A1 = [690, 120], A2 = [932, 716], I0 = [816, 185], I9 = [1032, 716];
    const seats = [[789, 123], ...[.05, .28, .52, .76].map(t => on(A0, A1, t)), A1, ...[.24, .48, .72, .95].map(t => on(A1, A2, t)), [640, 520], [739, 520], ...[.1, .38, .67, .96].map(t => on(I0, I9, t))];
    const row = ['llm', 'docs', 'rw', 'sem', 'kw', 'rr', 'cache', 'mcp', 'appr', 'local', 'data', 'ft', 'mlf', 'ev', 'self', 'guard'];
    // quem chega por um ramo nasce em cima do trilho e viaja junto com a linha
    const birth = { kw: tall ? [150, 150] : [365, 200], cache: tall ? [150, 215] : [365, 200], self: tall ? [150, 275] : [770, 200], mcp: llm, appr: mcp, local: llm };
    for (const id of ids) {
      if (start) o['n' + id] = id === 'llm' ? [...L([789, 123]), 52 * k / 36, 18] : [cx, cy, 0, 7];
      else if (end) o['n' + id] = [...L(seats[row.indexOf(id)]), tall ? .4 : .74, 7];
      else o['n' + id] = [...(here(id) ? pos[id] : birth[id] || pos[id]), here(id) ? size : 0, 7];
    }
    o.floor = [n === N && split(p)[1] === 2 || end ? 1 : 0];
    return o;
  }

  const NS = 'http://www.w3.org/2000/svg', el = {}, cell = {}, label = {};
  const make = (tag, cls, into = svg) => { const e = document.createElementNS(NS, tag); if (cls) e.setAttribute('class', cls); into.append(e); return e; };
  svg.replaceChildren();
  const LINES = ['K', 'D', 'M', 'O', 'S', 'F', 'B', 'A', 'I1', 'I2'];
  LINES.forEach(k => { el[k] = make('path'); });
  el.P = make('path'); el.V = make('path');
  const flow = make('g');
  for (const id of ids) {
    cell[id] = make('g', 'cell');
    cell[id].style.setProperty('--i', ids.indexOf(id));
    const g = make('g', 'in', cell[id]);
    g.innerHTML = '<rect x="-18" y="-18" width="36" height="36"/><path class="i-warn" d="M0-8V8M-8 0H8"/><path class="i-bad" d="M-7-7L7 7M7-7L-7 7"/><path class="i-ok" d="M-8 0L-2 7 8-6"/>';
  }
  for (const id of ids) { label[id] = make('text', 'hid'); }
  const ground = make('svg', 'floor hid'), base = make('g', '', ground);
  const lineFrom = { K: 'cache', D: 'docs', M: 'mcp', O: 'local', S: 'self', F: 'data' };

  let cur = -1, span = 1240, from = {}, to = {}, now = {}, t0 = 0, dur = 1, raf = 0, wait = 0, dots = [], spots = {}, lag = {}, pend = [], pendLines = [];
  let curve = q => q;
  const OUT = q => 1 - (1 - q) ** 3, INOUT = q => { // cubic-bezier(.33, 0, .2, 1): sai com calma e pousa desacelerando
    let a = 0, b = 1, s = q;
    for (let i = 0; i < 18; i++) { s = (a + b) / 2; 3 * (1 - s) ** 2 * s * .33 + 3 * (1 - s) * s * s * .2 + s ** 3 < q ? a = s : b = s; }
    return 3 * (1 - s) * s * s + s ** 3;
  };
  const RIDE = new Set(['kw', 'sem', 'cache', 'self', 'mcp', 'appr', 'local']); // andam no mesmo tempo da linha
  const ORDER = ['rw', 'kw', 'sem', 'docs', 'cache', 'rr', 'local', 'llm', 'appr', 'mcp', 'self', 'ev', 'mlf', 'guard', 'ft', 'data']; // da esquerda para a direita no desenho
  const P = ([x, y, k]) => `M${x + 97 * k} ${y + 716 * k}V${y + 121 * k}H${x + 322 * k}A${175 * k} ${199.5 * k} 0 0 1 ${x + 322 * k} ${y + 520 * k}H${x + 290 * k}M${x + 97 * k} ${y + 520 * k}H${x + 205 * k}`;
  const V = ([x, y, k]) => `M${x + 893 * k} ${y + 120 * k}L${x + 1130 * k} ${y + 716 * k}L${x + 1370 * k} ${y + 120 * k}`;
  const pathOf = p => { let d = ''; for (let i = 0; i < p.length; i += 2) d += (i ? 'L' : 'M') + p[i].toFixed(1) + ' ' + p[i + 1].toFixed(1); return d; };
  const put = (e, a, v) => { v = String(v); const k = '$' + a; if (e[k] !== v) { e[k] = v; e.setAttribute(a, v); } }; // só escreve no SVG o que mudou
  const place = () => {
    for (const k of LINES) { put(el[k], 'd', pathOf(now[k])); put(el[k], 'stroke-width', now.w[lineFrom[k] ? 1 : 0] * (lineFrom[k] ? .62 : 1)); }
    put(el.P, 'd', P(now.P)); put(el.V, 'd', V(now.V));
    put(el.P, 'stroke-width', now.P[3]); put(el.V, 'stroke-width', now.V[3]);
    for (const id of ids) {
      const [x, y, s, r] = now['n' + id], c = cell[id], [dx, dy] = spots[id];
      put(c, 'transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${Math.max(0, s).toFixed(3)})`);
      c.style.visibility = s < .02 ? 'hidden' : '';
      put(c.firstChild.firstChild, 'rx', r);
      put(label[id], 'x', x + dx); put(label[id], 'y', y + dy);
    }
    put(base, 'transform', `translate(${-now.floor[0] * span} 0)`);
  };
  const along = (p, u) => {
    let total = 0; const seg = [];
    for (let i = 2; i < p.length; i += 2) { const d = Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]); seg.push(d); total += d; }
    let r = u * total, i = 0;
    while (i < seg.length - 1 && r > seg[i]) r -= seg[i++];
    const f = seg[i] ? r / seg[i] : 0;
    return [p[i * 2] + (p[i * 2 + 2] - p[i * 2]) * f, p[i * 2 + 1] + (p[i * 2 + 3] - p[i * 2 + 1]) * f];
  };
  /* por onde os pedidos andam: quando quebra, eles param no quadradinho vermelho */
  const routes = p => {
    const [n, f] = split(p), o = to, low = [...o.A.slice(0, 2), ...o.B, ...o.A.slice(12)], end = [...o.I1, ...o.I2];
    const main = [[...o.A, ...end], [...low, ...end]], stop = [o.A, low];
    if (n === 2 && f === 1) return [[...o.A.slice(0, 2), ...o.nsem.slice(0, 2)]];
    if (n === 3 && f === 2) return [[...o.A.slice(0, 2), ...o.K, ...o.I2.slice(2)], main[0]];
    if (n === 4 && f) return f === 1 ? stop.map(r => [...r, ...o.I1]) : [main[0], [...o.A, ...o.I1, ...o.S]];
    if (n === 5) return [[...o.A, ...o.M]];
    if (n === 6 && f === 2) return [main[0], [...o.A, ...o.O]];
    if (n === 7) return [f === 1 ? o.F.slice(0, tall ? 8 : 6) : o.F];
    if (n === N && f === 1) return [];
    return f === 1 || (n === 1 && f === 2) ? stop : main;
  };
  const draw = t => {
    raf = 0;
    const u = Math.min(1, (t - t0) / dur);
    for (const k in to) {
      const late = lag[k] || 0, e = curve(Math.min(1, Math.max(0, (u - late) / (1 - late))));
      now[k] = to[k].map((v, i) => from[k][i] + (v - from[k][i]) * e);
    }
    place();
    if (pendLines.length && u >= .5) { for (const [e, c] of pendLines) cls(e, c); pendLines = []; }
    if (pend.length && u >= (curve === INOUT ? .9 : .78)) { for (const id of pend) { dress(id); cls(label[id], ''); } pend = []; } // o nome só aparece com a peça já no lugar
    let busy = u < 1;
    for (const d of dots) {
      const v = (t - d.t) / d.ms;
      d.e.style.visibility = v > 0 && v < 1 ? '' : 'hidden';
      if (v < 1) busy = true;
      if (v <= 0 || v >= 1) continue;
      const [x, y] = along(d.r, v);
      d.e.setAttribute('cx', x); d.e.setAttribute('cy', y);
    }
    if (busy) raf = requestAnimationFrame(draw);
  };

  function cls(e, name, base = '') { const c = (base + ' ' + name).trim(); if (e.getAttribute('class') !== c) c ? e.setAttribute('class', c) : e.removeAttribute('class'); }
  const dress = id => {
    spots[id] = spot(id, cur);
    label[id].setAttribute('text-anchor', spots[id][2]);
    label[id].textContent = id === 'llm' && split(cur)[0] === 1 ? 'ChatGPT' : NODES[id][0];
  };
  const set = (p, force) => {
    if (p === cur && !force) return;
    const still = cur < 0 || force || calm.matches, [n, f] = split(p), s = STAGES[n], logo = p === 0 || p >= LAST;
    const wasLogo = cur <= 0 || cur >= LAST, big = logo || wasLogo;
    cur = p;
    const mood = logo ? (p ? 'done' : '') : f === 0 ? 'warn' : f === 1 || s.stuck ? 'bad' : 'ok';
    items.forEach((e, i) => {
      e.classList.toggle('cur', i === n);
      e.querySelectorAll('.ph').forEach((h, q) => { h.classList.toggle('seen', q <= f); h.classList.toggle('now', q === f); });
    });
    [...jump.children].forEach((b, i) => { const c = i > n || (!i && !n) ? '' : p >= LAST ? 'done' : i === n ? mood : 'ok'; b.setAttribute('aria-current', i === n); cls(b, c); cls(prog.children[i], c); });
    to = target(p);
    from = still ? to : { ...now };
    t0 = performance.now(); dur = still ? 1 : big ? 820 : f === 1 ? 480 : 640;
    // coreografia: ao abrir, as letras afinam e se afastam antes de o A e o i se desdobrarem; ao fechar, as peças entram em fila
    curve = big ? INOUT : OUT; lag = {};
    for (const id of ids) lag['n' + id] = logo ? ORDER.indexOf(id) * .018 : wasLogo ? (id === 'llm' ? .06 : .16) : id === 'llm' || RIDE.has(id) ? 0 : .25;
    if (big) for (const k of LINES) lag[k] = logo ? .1 : .06;
    if (logo) lag.P = lag.V = lag.w = .16;
    if (still) now = { ...to };
    pend = [];
    for (const id of ids) {
      const seen = p >= since[id] && !logo;
      cls(cell[id], p >= LAST ? 'done fold' : state(id, p) + (logo ? ' fold' : ''), 'cell');
      const show = seen && (!tall || s.hot.includes(id) || (f === 2 && s.fix.includes(id)));
      const a = from['n' + id], b = to['n' + id], moved = !still && (Math.hypot(a[0] - b[0], a[1] - b[1]) > 2 || a[2] < .05);
      const gone = label[id].getAttribute('class') === 'hid';
      cls(label[id], show && !moved ? '' : 'hid');
      if (show && moved) pend.push(id);
      if (still || gone || (show && !moved)) dress(id); // texto e lugar só mudam com o nome invisível
    }
    const off = !logo && (f === 1 || s.stuck && f) ? s.off : [];
    pendLines = [];
    for (const k of LINES) {
      const c = lineFrom[k] && (logo || p < since[lineFrom[k]]) ? 'hid' : p >= LAST ? 'done' : off.includes(k) ? 'off' : '';
      // reabrindo a partir do logo, os ramos só aparecem com o trilho principal quase no lugar
      if (!still && wasLogo && !logo && lineFrom[k] && c !== 'hid') { pendLines.push([el[k], c]); cls(el[k], 'hid'); } else cls(el[k], c);
    }
    cls(el.V, logo ? '' : mood, 'v');
    cls(ground, n === N ? '' : 'hid', 'floor');
    base.querySelectorAll('.slab').forEach((r, i) => cls(r, i ? 'ok' : f === 2 ? 'bad' : mood, 'slab')); // a nuvem nova já entra verde
    flow.replaceChildren(); dots = [];
    if (!still && !logo) {
      const r = routes(p), many = n === 3 && f === 0 ? 14 : r.length ? 6 : 0, gap = many > 6 ? 190 : 400;
      for (let i = 0; i < many; i++) {
        const e = make('circle', 'dot', flow); e.setAttribute('r', tall ? 5 : 8); e.style.visibility = 'hidden';
        dots.push({ e, r: r[i % r.length], t: t0 + dur * .8 + i * gap, ms: f === 1 ? 1000 : 1500 });
      }
    }
    if (!raf) raf = requestAnimationFrame(draw);
  };
  const size = () => {
    tall = svg.clientWidth < 760;
    const w = tall ? 360 : 1200, h = tall ? 470 : 432;
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    svg.classList.toggle('tall', tall);
    const scale = Math.min(svg.clientWidth / w, svg.clientHeight / h) || 1;
    svg.style.setProperty('--f', Math.min(1.16, Math.max(1, (tall ? 13 : 16) / ((tall ? 14 : 18) * scale))).toFixed(3));
    const side = (svg.clientWidth / scale - w) / 2, full = w + side * 2; // o chão ocupa a largura toda
    span = full + 40;
    wide = Math.min(1.4, full / w);
    for (const [k, v] of [['x', -side], ['width', full], ['height', h], ['viewBox', `${-side} 0 ${full} ${h}`]]) ground.setAttribute(k, v);
    const y = tall ? 446 : 398, bh = tall ? 24 : 32;
    base.innerHTML = [L10('MLOps no Google Cloud', 'MLOps on Google Cloud'), L10('MLOps na AWS', 'MLOps on AWS')].map((t, i) =>
      `<rect class="slab" rx="5" x="${i * span - side}" y="${y}" width="${full}" height="${bh}"/><text x="${i * span - side + 14}" y="${y + bh * .69}">${t}</text>`).join('');
    set(Math.max(0, cur), true);
  };
  const top = () => parseFloat(getComputedStyle(stage).top) || 0;
  const room = () => run.offsetHeight - stage.offsetHeight;
  const pick = () => {
    wait = 0;
    const p = (top() - run.getBoundingClientRect().top) / room();
    set(Math.round(Math.min(1, Math.max(0, p)) * LAST));
  };
  const onScroll = () => { if (!wait) wait = requestAnimationFrame(pick); };
  jump.innerHTML = ['PAiV', ...STAGES.slice(1).map(s => s.name), L10('Agente', 'Agent')].map((n, i) => `<button type="button" id="jump-${i}"><span>${n}</span></button>`).join('');
  const prog = document.getElementById('dots');
  prog.innerHTML = '<i></i>'.repeat(N + 2);
  [...jump.children, ...prog.children].forEach((b, i) => b.style.setProperty('--n', i % (N + 2))); // no celular o trilho vira uma fila de quadradinhos
  hear(jump, 'click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    const i = [...jump.children].indexOf(b);
    scrollTo({ top: scrollY + run.getBoundingClientRect().top - top() + room() * (i ? i * 3 - 2 : 0) / LAST });
  });
  hear(window, 'scroll', onScroll, { passive: true });
  size(); pick();
  const ro = new ResizeObserver(() => { size(); onScroll(); });
  ro.observe(svg);
  cleanup.push(() => { ro.disconnect(); cancelAnimationFrame(raf); cancelAnimationFrame(wait); });
}
