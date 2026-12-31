import { evaluate } from './avaliacao.js';
import { cleanup, destroy, hear } from './base.js';
import { where } from './fronteira.js';
import { field } from './fundo.js';
import { call } from './ligacao.js';
import { entrances, whereami } from './micro.js';
import { wordmark } from './nome.js';
import { signature } from './paiv.js';
import { headline } from './titulo.js';

function init() {
  destroy();
  const pt = document.documentElement.lang.startsWith('pt');
  const home = document.getElementById('mark');
  if (home) { wordmark(home); headline(pt); where(pt); call(pt); evaluate(pt); whereami(); }
  if (document.getElementById('paiv')) signature(pt);
  // o que não aparece na primeira pintura espera o navegador ficar livre
  const late = setTimeout(() => {
    if (home) field(document.getElementById('inicio'), [home, ...document.querySelectorAll('.hero :is(h1,.role,.pitch>div:last-child p,.dock)')], document.getElementById('peek'));
    // os fundos do resto da página só são montados quando a pessoa chega perto
    const near = new IntersectionObserver(es => es.forEach(({ target: area, isIntersecting }) => {
      if (!isIntersecting) return;
      near.unobserve(area);
      field(area, [...area.querySelectorAll('h1,h2,.head>p,.lede,.acts>*,.mail>*')]);
    }), { rootMargin: '50% 0px' });
    document.querySelectorAll('.talk,.open').forEach(area => near.observe(area));
    cleanup.push(() => near.disconnect());
    entrances();
  }, 60);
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
}
// a prévia e os testes montam e desmontam a página por aqui
window.portfolioInit = init;
window.portfolioDestroy = destroy;
init();
