import { calm, cleanup, radios } from './base.js';

/* ---------- a linha da empresa: onde a IA roda e o que sai ----------
   Os textos das três posições estão no template (data-v). Aqui só se troca a posição e passa um pedido pelo caminho. */
export function where(pt) {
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
