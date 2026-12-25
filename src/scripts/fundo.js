import { BRANCO, calm, cleanup, hear, rand } from './base.js';

/* ---------- o fundo de pixels das áreas azuis ----------
   Quadradinhos quase da cor do fundo ocupam só o espaço vazio e adensam para a direita. Acendem por onde o ponteiro passa.
   Na hero, perto do convite (#peek), eles se abrem a partir do ponteiro e formam um bloco branco com o texto.
   Sozinho, o fundo só se mexe nos primeiros segundos; depois, só quando a pessoa mexe.
   textos: o que está dentro da área e não pode ficar sobre quadradinho. */
export function field(hero, textos, a) {
  const mark = document.getElementById('mark'), text = a && a.querySelector('.say2'), cv = document.createElement('canvas'), ctx = cv.getContext('2d');
  cv.className = 'field'; cv.setAttribute('aria-hidden', 'true');
  hero.prepend(cv);
  if (a) { a.classList.add('shut'); text.querySelectorAll('b,span').forEach(e => { e.innerHTML = e.textContent.trim().split(/\s+/).map(w => `<i class="off">${w}</i>`).join(' '); }); }
  const words = a ? [...text.querySelectorAll('i')] : [], out3 = u => 1 - (1 - u) ** 3;
  let d = 1, px = 16, ox = 0, oy = 0, C = 0, R = 0, base, heat, lvl, ring, wait, raf = 0, last = 0, awake = false, hint = 0, shut = 0, opened = 0, born = Infinity, ambient = 0, steps = [], touch = false, spark = 0;

  const size = () => {
    const h = hero.getBoundingClientRect(), p = (a || textos[0]).getBoundingClientRect(), rnd = rand(23);
    d = Math.min(devicePixelRatio || 1, 2); px = mark ? mark.getBoundingClientRect().height / 19 : Math.max(8.5, Math.min(16, innerWidth * .0117)); // o mesmo pixel do nome
    cv.width = Math.round(h.width * d); cv.height = Math.round(h.height * d);
    ox = (p.left - h.left) % px - px; oy = (p.top - h.top) % px - px; // a grade encosta no eixo do convite, ou do texto
    C = Math.ceil((h.width - ox) / px); R = Math.ceil((h.height - oy) / px);
    base = new Float32Array(C * R); heat = new Float32Array(C * R); lvl = new Float32Array(C * R); ring = new Uint8Array(C * R); wait = new Float32Array(C * R);
    // onde há texto não entra quadradinho
    const busy = textos.map(e => e.getBoundingClientRect()).map(r => [r.left - h.left - px * .8, r.top - h.top - px * .8, r.right - h.left + px * .8, r.bottom - h.top + px * .8]);
    const from = innerWidth > 900 ? (a ? (p.left - h.left) / h.width - .1 : .42) : .05;
    for (let k = 0; k < C * R; k++) {
      const x = ox + (k % C) * px, y = oy + ((k / C) | 0) * px, n = rnd(), g = rnd();
      if (busy.some(([l, t, r, b]) => x + px > l && x < r && y + px > t && y < b)) { base[k] = -1; continue; }
      const u = Math.max(0, (x / h.width - from) / (1 - from)), dense = .05 + .62 * u * u;
      base[k] = x / h.width > from && n < dense ? .05 + .09 * g : 0;
      if (!a) continue;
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
  function kick() { if (!raf && (calm.matches || born < Infinity)) raf = requestAnimationFrame(draw); }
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
  if (a) {
    hear(a, 'pointerenter', e => { if (e.pointerType !== 'touch') wake(e); });
    hear(a, 'pointerleave', e => { if (e.pointerType !== 'touch' && !a.matches(':focus-visible')) sleep(500); });
    hear(a, 'focus', () => { if (a.matches(':focus-visible')) wake(); });
    hear(a, 'blur', () => sleep(150));
    hear(a, 'pointerdown', e => { touch = e.pointerType === 'touch' && !awake; });
    hear(a, 'click', e => { if (touch) { e.preventDefault(); touch = false; wake(e); sleep(6000); } }); // no celular: o primeiro toque abre, o segundo desce
  }
  const ro = new ResizeObserver(size);
  ro.observe(hero); // a primeira chamada já vem com o tamanho certo
  // começa quando a área entra na tela
  const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); born = performance.now(); ambient = born + 4600; kick(); } }, { threshold: .15 });
  io.observe(hero);
  // uma espiada só, depois que o título termina: o centro do bloco acende e apaga
  if (a && !calm.matches) hint = setTimeout(() => {
    if (document.hidden || a.getBoundingClientRect().bottom < 60) return;
    for (let k = 0; k < C * R; k++) if (ring[k] && Math.random() < .55) heat[k] = 1;
    ambient = performance.now() + 900; kick();
  }, 8600);
  cleanup.push(() => {
    ro.disconnect(); io.disconnect(); cancelAnimationFrame(raf); [shut, hint, ...steps].forEach(clearTimeout);
    cv.remove();
    if (a) { a.classList.remove('shut', 'awake'); text.querySelectorAll('b,span').forEach(e => { e.textContent = e.textContent; }); }
  });
}
