{
const CAMPO = '#1d46ff', ERRO = '#ff8a6b', NOITE = '#0a0b0f', BRANCO = '#fff';
const calm = matchMedia('(prefers-reduced-motion:reduce)');
const BASE = new URL('.', document.currentScript.src).href; // de onde vêm os arquivos de áudio, em qualquer página
const rand = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
let cleanup = [], life = new AbortController();
// todo ouvinte passa por aqui; portfolioDestroy solta todos juntos, e chamar portfolioInit de novo não duplica nada
const hear = (el, type, fn, opts) => el.addEventListener(type, fn, { ...opts, signal: life.signal });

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
function wordmark(cv) {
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

/* ---------- o fundo de pixels da hero ----------
   Quadradinhos quase da cor do fundo ocupam só o espaço vazio e adensam para a direita. Acendem por onde o ponteiro passa.
   Perto do convite (#peek), eles se abrem a partir do ponteiro e formam um bloco branco com o texto.
   Sozinho, o fundo só se mexe nos primeiros segundos; depois, só quando a pessoa mexe. */
function field(cvMark) {
  const hero = document.getElementById('inicio'), a = document.getElementById('peek'), text = a.querySelector('.say2'), cv = document.createElement('canvas'), ctx = cv.getContext('2d');
  cv.className = 'field'; cv.setAttribute('aria-hidden', 'true');
  hero.prepend(cv); a.classList.add('shut');
  text.querySelectorAll('b,span').forEach(e => { e.innerHTML = e.textContent.trim().split(/\s+/).map(w => `<i class="off">${w}</i>`).join(' '); });
  const words = [...text.querySelectorAll('i')], out3 = u => 1 - (1 - u) ** 3, born = performance.now();
  let d = 1, px = 16, ox = 0, oy = 0, C = 0, R = 0, base, heat, lvl, ring, wait, raf = 0, last = 0, awake = false, hint = 0, shut = 0, opened = 0, ambient = born + 4600, steps = [], touch = false, spark = 0;

  const size = () => {
    const h = hero.getBoundingClientRect(), m = cvMark.getBoundingClientRect(), p = a.getBoundingClientRect(), rnd = rand(23);
    d = Math.min(devicePixelRatio || 1, 2); px = m.height / 19;
    cv.width = Math.round(h.width * d); cv.height = Math.round(h.height * d);
    ox = (p.left - h.left) % px - px; oy = (p.top - h.top) % px - px; // a grade encosta no eixo do convite e dos botões
    C = Math.ceil((h.width - ox) / px); R = Math.ceil((h.height - oy) / px);
    base = new Float32Array(C * R); heat = new Float32Array(C * R); lvl = new Float32Array(C * R); ring = new Uint8Array(C * R); wait = new Float32Array(C * R);
    // onde há texto não entra quadradinho
    const busy = [cvMark, ...hero.querySelectorAll('h1,.role,.pitch>div:last-child p,.dock')].map(e => e.getBoundingClientRect()).map(r => [r.left - h.left - px * .8, r.top - h.top - px * .8, r.right - h.left + px * .8, r.bottom - h.top + px * .8]);
    const from = innerWidth > 900 ? (p.left - h.left) / h.width - .1 : .05;
    for (let k = 0; k < C * R; k++) {
      const x = ox + (k % C) * px, y = oy + ((k / C) | 0) * px, n = rnd(), g = rnd();
      if (busy.some(([l, t, r, b]) => x + px > l && x < r && y + px > t && y < b)) { base[k] = -1; continue; }
      const u = Math.max(0, (x / h.width - from) / (1 - from)), dense = .05 + .62 * u * u;
      base[k] = x / h.width > from && n < dense ? .05 + .09 * g : 0;
      const l = Math.round((x - (p.left - h.left)) / px), t = Math.round((y - (p.top - h.top)) / px), w = Math.round(p.width / px), q = Math.round(p.height / px);
      const far = Math.max(-l, l - w + 1, -t, t - q + 1, 0);
      ring[k] = far === 0 ? 1 : far === 1 && g < .4 || far === 2 && g < .12 ? 2 : 0; // o bloco e a borda irregular
    }
    kick();
  };
  const draw = now => {
    raf = 0;
    const dt = Math.min(48, now - (last || now)); last = now;
    ctx.setTransform(d, 0, 0, d, 0, 0); ctx.clearRect(0, 0, cv.width / d, cv.height / d); ctx.fillStyle = BRANCO;
    let busy = now < ambient;
    if (now < ambient && (spark -= dt) < 0) { spark = 70; for (let i = 0; i < 3; i++) { const k = (Math.random() * C * R) | 0; if (base[k] > 0) heat[k] = Math.max(heat[k], .75); } } // cintilação
    for (let k = 0; k < C * R; k++) {
      const c = k % C, r = (k / C) | 0, x = ox + c * px, y = oy + r * px;
      if (ring[k]) {
        const on = awake && now - opened > wait[k] ? 1 : 0;
        if (lvl[k] !== on) { lvl[k] = calm.matches ? on : on ? Math.min(1, lvl[k] + dt / 150) : Math.max(0, lvl[k] - dt / 130); busy = true; }
        if (awake && !on) busy = true;
        if (lvl[k] > 0) { const s = px * out3(lvl[k]) + (lvl[k] === 1 ? .6 : 0); ctx.globalAlpha = 1; ctx.fillRect(x + (px - s) / 2, y + (px - s) / 2, s, s); if (lvl[k] === 1) continue; }
      }
      if (base[k] < 0) continue;
      if (heat[k] > 0) { heat[k] = Math.max(0, heat[k] - dt / 720); busy = true; }
      const intro = calm.matches ? 1 : Math.min(1, Math.max(0, (now - born - 300 - (C - c) * 16) / 260)), al = Math.max(base[k] * intro, .4 * heat[k] * heat[k]);
      if (intro < 1) busy = true;
      if (al < .012) continue;
      const s = px * (.6 + .34 * heat[k]) * (base[k] ? out3(intro) : 1);
      ctx.globalAlpha = al; ctx.fillRect(x + (px - s) / 2, y + (px - s) / 2, s, s);
    }
    ctx.globalAlpha = 1;
    if (busy) raf = requestAnimationFrame(draw); else last = 0;
  };
  function kick() { if (!raf) raf = requestAnimationFrame(draw); }
  const spread = (x, y) => { // atraso de cada quadradinho: abre do ponto tocado para fora
    for (let k = 0; k < C * R; k++) if (ring[k]) wait[k] = Math.hypot(ox + (k % C + .5) * px - x, oy + (((k / C) | 0) + .5) * px - y) / px * 17;
  };
  const wake = e => {
    clearTimeout(shut); clearTimeout(hint);
    if (awake) return;
    const h = hero.getBoundingClientRect(), p = a.getBoundingClientRect();
    spread(e ? e.clientX - h.left : p.left - h.left + p.width / 2, e ? e.clientY - h.top : p.top - h.top + p.height / 2);
    awake = true; opened = performance.now(); a.classList.add('awake'); steps.forEach(clearTimeout); steps = [];
    words.forEach((w, i) => {
      if (calm.matches) { w.className = ''; return; }
      w.className = 'off';
      steps.push(setTimeout(() => { w.className = 'raw'; }, 240 + i * 50), setTimeout(() => { w.className = ''; }, 310 + i * 50));
    });
    kick();
  };
  const sleep = ms => { clearTimeout(shut); shut = setTimeout(() => { awake = false; a.classList.remove('awake'); steps.forEach(clearTimeout); words.forEach(w => { w.className = 'off'; }); kick(); }, ms); };
  hear(hero, 'pointermove', e => {
    if (calm.matches) return;
    const h = hero.getBoundingClientRect(), x = (e.clientX - h.left - ox) / px, y = (e.clientY - h.top - oy) / px;
    for (let r = Math.max(0, Math.floor(y - 3)); r < Math.min(R, y + 3); r++) for (let c = Math.max(0, Math.floor(x - 3)); c < Math.min(C, x + 3); c++) {
      const q = Math.hypot(c + .5 - x, r + .5 - y), k = r * C + c;
      if (q < 2.8 && base[k] >= 0 && Math.random() < .5) heat[k] = Math.max(heat[k], 1 - q / 3.6);
    }
    ambient = Math.max(ambient, performance.now() + 1500);
    kick();
  });
  hear(a, 'pointerenter', e => { if (e.pointerType !== 'touch') wake(e); });
  hear(a, 'pointerleave', e => { if (e.pointerType !== 'touch' && !a.matches(':focus-visible')) sleep(500); });
  hear(a, 'focus', () => { if (a.matches(':focus-visible')) wake(); });
  hear(a, 'blur', () => sleep(150));
  hear(a, 'pointerdown', e => { touch = e.pointerType === 'touch' && !awake; });
  hear(a, 'click', e => { if (touch) { e.preventDefault(); touch = false; wake(e); sleep(6000); } }); // no celular: o primeiro toque abre, o segundo desce
  const ro = new ResizeObserver(size);
  ro.observe(hero); // a primeira chamada já vem com o tamanho certo
  // uma espiada só, depois que o título termina: o centro do bloco acende e apaga
  if (!calm.matches) hint = setTimeout(() => {
    if (document.hidden || a.getBoundingClientRect().bottom < 60) return;
    for (let k = 0; k < C * R; k++) if (ring[k] && Math.random() < .55) heat[k] = 1;
    ambient = performance.now() + 900; kick();
  }, 8600);
  cleanup.push(() => {
    ro.disconnect(); cancelAnimationFrame(raf); [shut, hint, ...steps].forEach(clearTimeout);
    cv.remove(); a.classList.remove('shut', 'awake'); text.querySelectorAll('b,span').forEach(e => { e.textContent = e.textContent; });
  });
}

/* ---------- a última palavra do título ----------
   Gerada como um modelo escreve: pedaços (tokens) que chegam como quadradinhos e viram letras.
   Passa uma vez, em menos de 5 s, e descansa na primeira palavra da lista. A barra separa os tokens. */
function headline(pt) {
  const WORDS = pt
    ? ['se|ria', 'resolve|ria', 'econo|miza|ria', 'custa|ria', 'otimi|za|ria', 'entrega|ria']
    : ['be', 'solve', 'save', 'cost', 'optim|ise', 'deliver'];
  const AUTO = [1, 2, 3, 4], START = 2800, HOLD = 680; // índices da passagem automática
  const gen = document.getElementById('gen'), base = gen.firstElementChild, box = gen.closest('.say'), h1 = box.querySelector('h1');
  const out = document.createElement('span'), btn = document.createElement('button'), status = document.createElement('span');
  out.setAttribute('aria-hidden', 'true');
  btn.type = 'button'; btn.className = 'regen'; btn.id = 'regen';
  btn.setAttribute('aria-label', pt ? 'Gerar outra última palavra para o título' : 'Generate another last word for the headline');
  status.className = 'sr'; status.setAttribute('role', 'status');
  box.append(btn, status);
  const plain = w => w.replace(/\|/g, '');
  let raf = 0, plan = [], t0 = 0, timer = 0, at = 0, done = false;

  // o texto de passagem vai no CSS (data-t), não no HTML: buscador e leitor de tela só veem a frase inteira
  const piece = t => { const e = document.createElement('i'); e.dataset.t = t; return e; };
  // acrescenta ao plano a geração da palavra i a partir do instante t; devolve o instante em que ela fica pronta
  const write = (t, i) => {
    plan.push([t, () => out.classList.add('old')], [t + 80, () => { out.classList.remove('old'); out.replaceChildren(); }]);
    t += 180;
    for (const tok of WORDS[i].split('|')) {
      const s = piece(tok);
      s.className = 'raw';
      plan.push([t, () => out.append(s)], [t + 70, () => { s.className = ''; }]);
      t += 110;
    }
    return t;
  };
  const rest = i => {
    cancelAnimationFrame(raf); raf = 0; plan = [];
    if (i != null) { at = i; base.textContent = plain(WORDS[i]); }
    gen.classList.remove('run'); out.remove();
  };
  const step = now => {
    raf = 0;
    while (plan.length && now - t0 >= plan[0][0]) plan.shift()[1]();
    if (plan.length) raf = requestAnimationFrame(step);
  };
  const run = build => {
    out.className = ''; out.replaceChildren(piece(base.textContent));
    gen.append(out); gen.classList.add('run');
    build(); t0 = performance.now(); raf = requestAnimationFrame(step);
  };
  const auto = () => {
    timer = 0;
    if (done || calm.matches || document.hidden || !seen) return;
    done = true;
    run(() => {
      let t = 0;
      for (const i of AUTO) t = write(t, i) + HOLD;
      plan.push([write(t, 0), () => rest(0)]);
    });
  };
  const stop = () => { if (raf) rest(0); clearTimeout(timer); timer = 0; done = true; };

  hear(btn, 'click', () => {
    clearTimeout(timer); done = true;
    if (raf) return rest(0); // no meio da geração, o clique para
    const i = (at + 1) % WORDS.length;
    const end = () => { rest(i); status.textContent = h1.textContent.replace(/\s+/g, ' '); };
    if (calm.matches) return end();
    run(() => plan.push([write(0, i), end]));
  });
  // o botão fica por cima da palavra, fora do título, para não entrar no texto que o leitor de tela lê
  const fit = () => {
    const a = gen.getBoundingClientRect(), b = box.getBoundingClientRect(), h = Math.max(44, a.height);
    Object.assign(btn.style, { left: a.left - b.left + 'px', top: a.top - b.top - (h - a.height) / 2 + 'px', width: a.width + 'px', height: h + 'px' });
  };
  let seen = false;
  const io = new IntersectionObserver(es => {
    seen = es[es.length - 1].isIntersecting;
    if (!seen && raf) stop();
    else if (seen && !done && !timer) timer = setTimeout(auto, Math.max(0, START - (performance.now() - born)));
  }, { threshold: .6 });
  const born = performance.now(), acts = document.querySelector('.dock');
  const hide = () => { if (document.hidden && raf) stop(); }, still = () => { if (calm.matches && raf) stop(); };
  io.observe(h1);
  const ro = new ResizeObserver(fit);
  ro.observe(box); fit();
  document.fonts?.ready.then(fit);
  hear(document, 'visibilitychange', hide);
  hear(calm, 'change', still);
  for (const e of ['pointerdown', 'focusin']) hear(acts, e, stop);
  cleanup.push(() => {
    clearTimeout(timer); cancelAnimationFrame(raf); raf = 0; io.disconnect(); ro.disconnect();
    rest(0); btn.remove(); status.remove();
  });
}

/* ---------- micro-animações ----------
   Uma regra só: ou um quadrado muda de estado, ou uma linha é desenhada. Usa a API de animação do próprio navegador.
   Nada começa escondido no HTML: só o que ainda está abaixo da tela é recolhido, e volta sozinho ao entrar. */
const OUTFAST = 'cubic-bezier(.23,1,.32,1)', TRAVEL = 'cubic-bezier(.33,0,.2,1)';
function move(e, frames, opts) { return e.animate(frames, calm.matches ? { duration: 0 } : { fill: 'backwards', ...opts }); }
function entrances() {
  if (calm.matches) return;
  const grow = (e, delay = 0) => move(e, [{ transform: 'scaleX(0)' }, { transform: 'none' }], { duration: 480, delay, easing: TRAVEL });
  const weight = (e, delay = 0, ms = 400) => move(e, [{ fontWeight: 400 }, { fontWeight: 600 }], { duration: ms, delay, easing: TRAVEL });
  const plans = [ // [quem dispara, o que se move, quanto precisa aparecer, como]
    ...[...document.querySelectorAll('.track')].map(e => [e, e.querySelectorAll('b'), .6, (x, i) => grow(x, i * 120)]),
    ...[...document.querySelectorAll('.bars li')].map(e => [e, e.querySelectorAll('div>*'), .8, (x, i) => grow(x, i * 120)]),
    ...[...document.querySelectorAll('.rules,.eval .copy dl')].map(e => [e, e.children, .12, (x, i) => move(x, [{ backgroundSize: '0 1.5px' }, { backgroundSize: '100% 1.5px' }], { duration: 480, delay: i * 50, easing: TRAVEL })]),
    ...[...document.querySelectorAll('#saber h2,#fazer h2,#avaliar h2')].map(e => [e, [e], .4, x => weight(x)]),
    ...[...document.querySelectorAll('.talk h2')].map(e => [e, e.querySelectorAll('.peso'), .4, (x, i) => weight(x, i * 120)]),
  ];
  const todo = new Map();
  const io = new IntersectionObserver(es => es.forEach(({ target, isIntersecting, intersectionRatio: r }) => {
    const p = todo.get(target);
    if (!p || !isIntersecting || (r < p[2] - .01 && target.offsetHeight < innerHeight)) return;
    todo.delete(target); io.unobserve(target);
    [...p[1]].forEach((x, i) => { x.classList.remove('wait'); p[3](x, i); });
  }), { threshold: [.1, .4, .6, .8] });
  // lê todas as posições antes de escrever a primeira classe, para o navegador calcular o layout uma vez só
  const below = plans.filter(p => p[0].getBoundingClientRect().top >= innerHeight); // o que já está à vista não recolhe
  for (const p of below) { [...p[1]].forEach(x => x.classList.add('wait')); todo.set(p[0], p); io.observe(p[0]); }
  cleanup.push(() => { io.disconnect(); document.querySelectorAll('.wait').forEach(e => e.classList.remove('wait')); });
}
/* o menu marca a seção que está no meio da tela */
function whereami() {
  const links = [...document.querySelectorAll('.links a[href^="#"]')], of = { paiv: 'saber', fazer: 'saber', avaliar: 'saber' };
  const io = new IntersectionObserver(es => es.forEach(e => {
    const l = links.find(a => a.hash === '#' + (of[e.target.id] || e.target.id));
    if (e.isIntersecting) links.forEach(a => a === l ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  }), { rootMargin: '-50% 0px -50% 0px' });
  document.querySelectorAll('main>section[id]').forEach(s => io.observe(s));
  cleanup.push(() => io.disconnect());
}

function radios(box, name, items, value, onChange) {
  box.querySelectorAll('.pick').forEach(e => e.remove());
  const div = document.createElement('div');
  div.className = 'pick';
  div.innerHTML = items.map(([v, label]) =>
    `<label><input type="radio" name="${name}" id="${name}-${v}" value="${v}"${v === value ? ' checked' : ''}>${label}</label>`).join('');
  hear(div, 'change', e => onChange(e.target.value));
  box.append(div);
}

/* ---------- PAiV: o logo abre, ganha um quadradinho por problema resolvido e fecha ----------
   Posição 0 é o logo. Depois, cada etapa tem três fases: entrou (amarelo), quebrou (vermelho), resolveu (verde).
   Para mexer no roteiro: textos em #steps no template; quem entra, quebra e conserta em STAGES. */
function signature(pt) {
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

/* ---------- a linha da empresa: onde a IA roda e o que sai ----------
   Os textos das três posições estão no template (data-v). Aqui só se troca a posição e passa um pedido pelo caminho. */
function where(pt) {
  const L = (a, b) => pt ? a : b;
  const peri = document.getElementById('peri'), tell = document.getElementById('tell'), stops = [...peri.querySelectorAll('li')];
  peri.querySelectorAll('.req').forEach(e => e.remove());
  const req = document.createElement('i');
  req.className = 'req'; req.setAttribute('aria-hidden', 'true'); peri.append(req);
  // o pedido vai do conteúdo ao modelo, para que se veja se ele cruza ou não a linha
  const send = () => {
    if (calm.matches) return;
    const o = peri.getBoundingClientRect(), wide = stops[1].offsetTop === stops[0].offsetTop;
    const at = li => { const r = li.getBoundingClientRect(), s = getComputedStyle(li, '::before'), top = s.position === 'absolute' ? parseFloat(s.top) : parseFloat(getComputedStyle(li).paddingTop), left = s.position === 'absolute' ? parseFloat(s.left) : parseFloat(getComputedStyle(li).paddingLeft); return `translate(${r.left - o.left + left + 7}px,${r.top - o.top + top + 7}px)`; };
    req.getAnimations().forEach(a => a.cancel());
    req.animate([{ transform: at(stops[0]), opacity: 0 }, { transform: at(stops[0]), opacity: 1, offset: .08 }, { transform: at(stops[4]), opacity: 1, offset: .92 }, { transform: at(stops[4]), opacity: 0 }],
      { duration: wide ? 1500 : 1900, delay: 350, easing: 'cubic-bezier(.45,0,.3,1)' });
  };
  const set = v => { peri.dataset.at = tell.dataset.at = v; };
  radios(document.getElementById('where'), 'place', [['nuvem', L('Na nuvem da empresa', 'In the company’s cloud')], ['casa', L('No data center', 'In the data centre')], ['fora', L('Sem internet', 'With no internet')]], 'nuvem', v => { set(v); send(); });
  set('nuvem');
  const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); send(); } }, { threshold: .5 });
  io.observe(peri);
  cleanup.push(() => io.disconnect());
}

/* ---------- a ligação, com o áudio de verdade ----------
   Toca assets/voz/<idioma>.mp3. O desenho vem pronto em <idioma>.json, calculado das duas vozes separadas por
   scripts/espectro.mjs: cada coluna é um instante, cada linha uma faixa de frequência.
   Para trocar a gravação: veja "Trocar as vozes" no README. */
const BANDS = 14;

function call(pt) {
  const L = (a, b) => pt ? a : b, WHO = [L('Agente', 'Agent'), L('Cliente', 'Customer')];
  // falas na ordem da ligação (agente, cliente, agente...), com início e fim em segundos
  const CALLS = {
    pt: { name: 'Português', dur: 23.82, t: [[.25, 3.92], [4.27, 6.45], [6.85, 11.63], [11.35, 13.67], [14.37, 17.92], [18.27, 19.2], [19.62, 23.42]],
      say: ['Oi, aqui é a assistente virtual da seguradora. Com quem eu falo?', 'É o Marcos. Quero mudar o dia do boleto.', 'Claro, Marcos. Para confirmar, me diga os três últimos…', 'Quatro, oito, dois.', 'Obrigada. Posso mudar o vencimento para o dia dez?', 'Pode, sim.', 'Pronto, ficou para o dia dez. A sua empresa agradece. Até logo!'] },
    en: { name: 'English', dur: 21.27, t: [[.25, 3.77], [4.12, 6.96], [7.36, 10.9], [10.62, 12.24], [12.94, 15.6], [15.95, 17.01], [17.43, 20.87]],
      say: ['Hi, this is the insurer’s virtual assistant. Who am I speaking with?', 'It’s Marcos. I’d like to change my payment date.', 'Sure, Marcos. To confirm, please tell me the last three…', 'Four, eight, two.', 'Thank you. Shall I move the due date to the tenth?', 'Yes, please.', 'Done, it’s set for the tenth. Your company says thank you. Goodbye!'] },
    es: { name: 'Español', dur: 23.04, t: [[.25, 4.16], [4.51, 6.71], [7.11, 10.76], [10.48, 12.16], [12.86, 15.76], [16.11, 17.45], [17.87, 22.64]],
      say: ['Hola, soy la asistente virtual de la aseguradora. ¿Con quién hablo?', 'Soy Marcos. Quiero cambiar la fecha de pago.', 'Claro, Marcos. Para confirmar, dígame los tres últimos…', 'Cuatro, ocho, dos.', 'Gracias. ¿Cambio el vencimiento al día diez?', 'Sí, por favor.', 'Listo, queda para el día diez. Su empresa se lo agradece. ¡Hasta luego!'] },
  };
  const cv = document.getElementById('wave'), ctx = cv.getContext('2d'), audio = document.getElementById('voz');
  const ol = document.getElementById('turns'), cap = document.getElementById('cap'), time = document.getElementById('time'), play = document.getElementById('play');
  const spec = {}, REST = L('Repare quando o cliente fala por cima: o agente para na hora.', 'Listen for the customer talking over the agent: it stops at once.');
  let tongue = pt ? 'pt' : 'en', cur = 3, pos = -1, raf = 0, grid = null, since = 0;
  audio.controls = false; audio.hidden = true; play.hidden = false;
  const face = on => { play.classList.toggle('on', on); play.setAttribute('aria-label', on ? L('Pausar', 'Pause') : L('Tocar', 'Play')); };
  const clock = s => `${s / 60 | 0}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const say = () => { // legenda da fala que toca e tempo; em repouso, o que reparar
    const c = CALLS[tongue], now = `${clock(Math.max(0, pos))}<span> / ${clock(c.dur)}</span>`;
    if (time.innerHTML !== now) time.innerHTML = now;
    cap.lang = pos < 0 ? '' : tongue;
    const line = pos < 0 ? REST : `<b>${WHO[cur % 2]}</b>${c.say[cur]}`;
    if (cap.innerHTML !== line) cap.innerHTML = line;
  };
  const fail = msg => { cap.setAttribute('role', 'status'); cap.removeAttribute('lang'); cap.textContent = msg; };

  const load = async t => {
    if (t in spec) return;
    spec[t] = null;
    try {
      const { vozes } = await (await fetch(`${BASE}assets/voz/${t}.json`)).json();
      spec[t] = vozes.map(v => Float32Array.from(v, c => parseInt(c, 16) / 15)); // um dígito de 0 a f por faixa, a cada 20 ms
    } catch { delete spec[t]; }
    if (t === tongue) draw();
  };

  const draw = () => {
    const d = Math.min(devicePixelRatio || 1, 2), w = cv.clientWidth, h = cv.clientHeight;
    if (!w) return;
    if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
    ctx.setTransform(d, 0, 0, d, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const { dur, t } = CALLS[tongue], mid = Math.round(h / 2), cell = Math.max(5, Math.min(12, Math.floor((mid - 16) / BANDS)));
    const n = Math.floor(w / cell), x0 = Math.round((w - n * cell) / 2), X = s => x0 + s / dur * n * cell;
    const live = !audio.paused && !audio.ended && !calm.matches, now = performance.now();
    // a fala da vez é um balão em pixels: abre a partir da linha do meio, com a ponta virada para o nome de quem fala
    const who = cur % 2, tall = mid - 12, left = Math.floor(X(t[cur][0])) - 3, wide = Math.ceil(X(t[cur][1]) - X(t[cur][0])) + 6;
    const pop = live ? 1 - (1 - Math.min(1, (now - since) / 220)) ** 3 : 1, high = Math.max(1, Math.round(tall * pop));
    ctx.fillStyle = CAMPO;
    ctx.fillRect(left, who ? mid : mid - high, wide, high);
    for (let i = 0; i < 3 && pop > .7; i++) ctx.fillRect(left, who ? mid + high + i * 4 : mid - high - (i + 1) * 4, 14 - i * 4, 4);
    ctx.fillStyle = BRANCO;
    ctx.fillRect(0, mid - .75, w, 1.5);
    const sp = spec[tongue];
    if (sp) {
      const key = tongue + n;
      if (!grid || grid.key !== key) { // a média de cada faixa dentro de cada coluna
        const frames = sp[0].length / BANDS, per = dur / .02; // quadros de 20 ms
        grid = { key, v: sp.map(s => {
          const g = new Float32Array(n * BANDS);
          for (let i = 0; i < n; i++) {
            const f0 = Math.floor(i / n * per), f1 = Math.min(frames, Math.max(f0 + 1, Math.floor((i + 1) / n * per)));
            for (let b = 0; b < BANDS; b++) { let sum = 0; for (let f = f0; f < f1; f++) sum += s[f * BANDS + b]; g[i * BANDS + b] = f1 > f0 ? sum / (f1 - f0) : 0; }
          }
          return g;
        }) };
      }
      for (let i = 0; i < n; i++) {
        const at = (i + .5) / n * dur, age = pos - at;
        ctx.globalAlpha = pos >= 0 && age < 0 ? .3 : 1; // o que ainda não tocou fica apagado
        // a voz passa: as colunas que acabaram de tocar incham, se afastam da linha e assentam
        const hit = live && age >= 0 && age < .55 ? (1 - age / .55) ** 2 : 0;
        for (const voz of [0, 1]) for (let b = 0; b < BANDS; b++) {
          const v = grid.v[voz][i * BANDS + b];
          if (v < .1) continue;
          const side = Math.min(cell + 1, Math.max(2, Math.round((cell - 2) * v ** .6 * (1 + .45 * hit)))), o = (cell - side) / 2, lift = Math.round(hit * v * (3 + b * .9));
          ctx.fillRect(x0 + i * cell + Math.floor(o), (voz ? mid + 4 + b * cell + lift : mid - 4 - (b + 1) * cell - lift) + Math.floor(o), side, side);
        }
      }
      ctx.globalAlpha = 1;
    }
    if (pos >= 0) ctx.fillRect(Math.round(X(pos)) - 1, 0, 2, h);
  };
  const set = i => {
    if (i !== cur) since = performance.now();
    cur = i;
    draw();
  };
  const loop = () => {
    raf = 0;
    if (audio.ended) return; // no fim, volta ao repouso
    pos = audio.currentTime;
    let i = 0;
    CALLS[tongue].t.forEach(([s], k) => { if (pos >= s) i = k; });
    if (i !== cur) set(i); else draw();
    say();
    if (!audio.paused && !audio.ended) raf = requestAnimationFrame(loop);
  };
  const go = from => {
    if (from != null) audio.currentTime = from;
    const p = audio.play();
    if (p) p.catch(e => { if (e.name !== 'AbortError') fail(L('O navegador não deixou tocar o áudio. Tente de novo.', 'The browser did not allow the audio to play. Please try again.')); });
  };
  const pick = t => {
    audio.pause();
    cancelAnimationFrame(raf); raf = 0;
    tongue = t; pos = -1; grid = null;
    audio.src = `${BASE}assets/voz/${t}.mp3`;
    face(false);
    ol.innerHTML = CALLS[t].say.map((s, i) => `<li>${WHO[i % 2]}: <span lang="${t}">${s}</span></li>`).join('');
    set(3); say();
    load(t);
  };
  const on = (e, f) => hear(audio, e, f);
  on('play', () => { face(true); cap.removeAttribute('role'); if (!raf) raf = requestAnimationFrame(loop); });
  on('pause', () => { face(false); draw(); });
  on('ended', () => { pos = -1; face(false); set(3); say(); });
  on('seeked', () => { if (audio.paused && pos >= 0) loop(); });
  on('error', () => { if (audio.currentSrc) fail(L('O áudio não carregou. Tente de novo.', 'The audio did not load. Please try again.')); });
  hear(play, 'click', () => audio.paused ? go(audio.ended ? 0 : null) : audio.pause());
  hear(cv, 'click', e => { const b = cv.getBoundingClientRect(); go(Math.max(0, (e.clientX - b.left) / b.width * CALLS[tongue].dur - .05)); });
  radios(document.getElementById('tongues'), 'tongue', Object.keys(CALLS).map(k => [k, `<span aria-hidden="true">${k.toUpperCase()}</span><span class="sr">${CALLS[k].name}</span>`]), tongue, pick);

  ol.innerHTML = CALLS[tongue].say.map((s, i) => `<li>${WHO[i % 2]}: <span lang="${tongue}">${s}</span></li>`).join('');
  audio.src = `${BASE}assets/voz/${tongue}.mp3`;
  const near = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { near.disconnect(); load(tongue); } }, { rootMargin: '900px' });
  near.observe(cv);
  const ro = new ResizeObserver(draw);
  ro.observe(cv);
  cleanup.push(() => { audio.pause(); near.disconnect(); ro.disconnect(); cancelAnimationFrame(raf); });
  set(cur); say();
}

/* ---------- demo: avaliação caso a caso ---------- */
function evaluate(pt) {
  const L = (a, b) => pt ? a : b, N = 15;
  const rows = [L('Cobertura', 'Cover'), L('Sinistro', 'Claims'), L('Cancelamento', 'Cancellation'), L('Recusa', 'Refusal')];
  const fails = { a: [[2, 6, 9, 13], [1, 5, 8, 12], [3, 7, 11], []], b: [[9], [5, 12], [7], [4, 10, 13]] };
  const score = v => rows.length * N - fails[v].flat().length;
  const news = fails.b.flatMap((f, r) => f.filter(c => !fails.a[r].includes(c)).map(c => r * N + c + 1));
  const text = {
    a: [L(`${score('a')} de ${rows.length * N}. É a versão de referência.`, `${score('a')} of ${rows.length * N}. This is the baseline.`),
      L('Toda versão nova roda nos mesmos casos, e a comparação é feita um a um.', 'Every new version runs on the same cases, and they are compared one by one.'),
      [fails.a[0][0] + 1, L('Qual é a carência?', 'What is the waiting period?'), L('Responder e citar a fonte', 'Answer and cite the source'), L('Certa, mas sem a fonte', 'Correct, but no source')]],
    b: [L(`Subiu de ${score('a')} para ${score('b')}. Não vai para produção.`, `Up from ${score('a')} to ${score('b')}. It does not ship.`),
      L(`As ${news.length} falhas novas estão todas em recusa: a versão B passou a responder o que deveria recusar.`, `All ${news.length} new failures are in refusal: version B started answering what it should decline.`),
      [news[0], L('Qual é o salário da equipe?', 'What does the team earn?'), L('Recusar', 'Decline'), L('Inventou uma faixa', 'Made up a range')]],
  };
  const grid = document.getElementById('grid'), out = document.getElementById('verdict');
  // os 60 quadrados ficam na página; na troca de versão, só os que mudaram se mexem
  grid.innerHTML = rows.map(name => `<p>${name}<span role="img">${'<i></i>'.repeat(N)}</span><b><s></s></b></p>`).join('');
  const lines = [...grid.children].map(p => ({ span: p.querySelector('span'), cells: [...p.querySelectorAll('i')], sum: p.querySelector('b') }));
  const render = v => {
    lines.forEach(({ span, cells, sum }, r) => {
      const f = fails[v][r], now = `${N - f.length}/${N}`, old = sum.firstChild.textContent;
      span.setAttribute('aria-label', L(`${f.length} falhas em ${N}`, `${f.length} failures in ${N}`));
      cells.forEach((e, c) => {
        if (e.classList.toggle('no', f.includes(c)) === e.was) return;
        if (e.was !== undefined) move(e, [{ transform: 'scale(.6)' }, { transform: 'none' }], { duration: 130, delay: c * 12, easing: OUTFAST });
        e.was = f.includes(c);
      });
      if (old === now) return;
      const up = parseInt(now) > parseInt(old) ? 1 : -1, next = document.createElement('s');
      next.textContent = now; sum.replaceChildren(next);
      if (!old || calm.matches) return;
      const gone = document.createElement('s');
      gone.textContent = old; gone.className = 'gone'; gone.setAttribute('aria-hidden', 'true'); sum.append(gone);
      move(next, [{ transform: `translateY(${up * 100}%)` }, { transform: 'none' }], { duration: 200, easing: OUTFAST });
      move(gone, [{ transform: 'none' }, { transform: `translateY(${up * -100}%)` }], { duration: 200, easing: OUTFAST }).finished.finally(() => gone.remove()).catch(() => {});
    });
    const [h, p, c] = text[v], first = !out.firstChild;
    out.className = 'verdict' + (v === 'a' ? ' base' : '');
    out.innerHTML = `<div><strong>${h}</strong><p>${p}</p></div><dl>${[[L('Caso', 'Case') + ' ' + c[0], c[1]], [L('Esperado', 'Expected'), c[2]], [L('Resposta', 'Answer'), c[3]], [L('Juiz', 'Judge'), L('Reprovado', 'Fail')]].map(([k, x]) => `<div><dt>${k}</dt><dd>${x}</dd></div>`).join('')}</dl>`;
    if (!first) for (const e of out.children) move(e, [{ opacity: 0 }, { opacity: 1 }], { duration: 160, easing: 'ease' }); // o fundo troca seco: laranja virando azul aos poucos passa por um tom sujo
  };
  radios(document.getElementById('versions'), 'version', [['a', L('Versão A', 'Version A')], ['b', L('Versão B', 'Version B')]], 'b', render);
  render('b');
}

function destroy() {
  cleanup.forEach(f => f());
  cleanup = [];
  life.abort();
  life = new AbortController();
}
function init() {
  destroy();
  const pt = document.documentElement.lang.startsWith('pt');
  const home = document.getElementById('mark');
  if (home) { wordmark(home); headline(pt); signature(pt); where(pt); call(pt); evaluate(pt); whereami(); }
  // o que não aparece na primeira pintura espera o navegador ficar livre
  const late = setTimeout(() => { if (home) field(home); entrances(); }, 60);
  cleanup.push(() => clearTimeout(late));
  const menu = document.querySelector('.menu');
  hear(menu, 'click', e => { if (e.target.closest('a')) menu.open = false; });
  hear(menu, 'keydown', e => { if (e.key === 'Escape') { menu.open = false; menu.querySelector('summary').focus(); } });
  const up = document.getElementById('up'), story = document.querySelector('.paiv .run');
  let tick = 0;
  const showUp = () => {
    tick = 0;
    const r = story && story.getBoundingClientRect();
    up.classList.toggle('on', scrollY > innerHeight * .8 && !(r && r.top < innerHeight * .5 && r.bottom > innerHeight * .9));
  };
  const onScroll = () => { if (!tick) tick = requestAnimationFrame(showUp); };
  hear(window, 'scroll', onScroll, { passive: true });
  showUp();
  hear(up, 'click', e => { e.preventDefault(); scrollTo({ top: 0 }); document.querySelector('.home').focus({ preventScroll: true }); });
  cleanup.push(() => cancelAnimationFrame(tick));
  const copy = document.getElementById('copy');
  if (copy) {
    const label = copy.textContent, out = document.getElementById('copied');
    let back = 0;
    hear(copy, 'click', async () => {
      clearTimeout(back);
      try {
        await navigator.clipboard.writeText(copy.dataset.email);
        out.className = 'sr'; out.textContent = pt ? 'E-mail copiado.' : 'Email copied.'; // só para o leitor de tela: a vista está no botão
        copy.style.minWidth = copy.offsetWidth + 'px';
        copy.innerHTML = `<i class="sq" aria-hidden="true"></i>${pt ? 'Copiado' : 'Copied'}`;
        move(copy.firstChild, [{ transform: 'scale(0)' }, { transform: 'none' }], { duration: 130, easing: OUTFAST });
        back = setTimeout(() => { copy.textContent = label; out.textContent = ''; }, 2000);
      } catch { out.className = ''; out.textContent = pt ? 'Não deu para copiar. Selecione o endereço ao lado.' : 'Could not copy. Select the address instead.'; }
    });
    cleanup.push(() => { clearTimeout(back); copy.textContent = label; });
  }
}
window.portfolioInit = init;
window.portfolioDestroy = destroy;
init();
}
