import { calm, cleanup, hear } from './base.js';

/* ---------- a última palavra do título ----------
   Gerada como um modelo escreve: pedaços (tokens) que chegam como quadradinhos e viram letras.
   Passa uma vez, em menos de 5 s, e descansa na primeira palavra da lista. A barra separa os tokens. */
export function headline(pt) {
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
