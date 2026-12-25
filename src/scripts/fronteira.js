import { OUTFAST, calm, cleanup, radios } from './base.js';

/* ---------- a linha da empresa: onde a IA roda e o que sai ----------
   Os textos das três posições estão no template (data-v). Aqui se troca a posição, se destaca o que mudou nela e passa um pedido pelo caminho. */
export function where(pt) {
  const L = (a, b) => pt ? a : b;
  const peri = document.getElementById('peri'), tell = document.getElementById('tell'), leaves = document.getElementById('leaves'), shift = document.getElementById('shift'), stops = [...peri.querySelectorAll('li')];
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
  const blocks = [...peri.querySelectorAll('li,.deck')], text = (group, v) => [...group.children].find(e => e.dataset.v.split(' ').includes(v));
  let now = 'nuvem';
  const set = v => {
    const changed = blocks.filter(b => {
      const groups = [...b.querySelectorAll('.sw')].filter(g => { const other = text(g, v) !== text(g, now); g.classList.toggle('novo', other); return other; });
      b.classList.toggle('mudou', groups.length > 0);
      return groups.length;
    });
    peri.classList.toggle('troca', changed.length > 0); // quem não mudou recua
    if (!calm.matches) changed.forEach(b => b.animate([{ transform: 'scale(.4)' }, { transform: 'none' }], { duration: 260, easing: OUTFAST, pseudoElement: '::before' }));
    const names = () => new Intl.ListFormat(pt ? 'pt' : 'en').format(changed.map(b => b.querySelector('h3').textContent)); // só na troca: montar isto na abertura trava o celular
    shift.textContent = changed.length ? L(`Mudaram ${changed.length} de ${blocks.length} blocos: ${names()}.`, `${changed.length} of ${blocks.length} blocks changed: ${names()}.`) : '';
    peri.dataset.at = tell.dataset.at = leaves.dataset.at = now = v;
  };
  radios(document.getElementById('where'), 'place', [['nuvem', L('Na nuvem da empresa', 'In the company’s cloud')], ['casa', L('No data center', 'In the data centre')], ['fora', L('Sem internet', 'With no internet')]], 'nuvem', v => { set(v); send(); });
  set('nuvem');
  const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); send(); } }, { threshold: .5 });
  io.observe(peri);
  cleanup.push(() => io.disconnect());
}
