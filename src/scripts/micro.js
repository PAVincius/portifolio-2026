import { TRAVEL, calm, cleanup, move } from './base.js';

export function entrances() {
  if (calm.matches) return;
  const grow = (e, delay = 0) => move(e, [{ transform: 'scaleX(0)' }, { transform: 'none' }], { duration: 480, delay, easing: TRAVEL });
  const weight = (e, delay = 0, ms = 400) => move(e, [{ fontWeight: 400 }, { fontWeight: 600 }], { duration: ms, delay, easing: TRAVEL });
  const plans = [ // [quem dispara, o que se move, quanto precisa aparecer, como]
    ...[...document.querySelectorAll('.track')].map(e => [e, e.querySelectorAll('b'), .6, (x, i) => grow(x, i * 120)]),
    ...[...document.querySelectorAll('.bars li')].map(e => [e, e.querySelectorAll('div>*'), .8, (x, i) => grow(x, i * 120)]),
    ...[...document.querySelectorAll('.rules,.eval .copy dl')].map(e => [e, e.children, .12, (x, i) => move(x, [{ backgroundSize: '0 1.5px' }, { backgroundSize: '100% 1.5px' }], { duration: 480, delay: i * 50, easing: TRAVEL })]),
    ...[...document.querySelectorAll('.feitos article')].map(e => [e, [e], .1, x => move(x, [{ backgroundSize: '0 1.5px' }, { backgroundSize: '100% 1.5px' }], { duration: 480, easing: TRAVEL })]),
    ...[...document.querySelectorAll('.feitos figure')].map(e => [e, e.querySelectorAll('.cem b,.falhas'), .4, (x, i) => move(x, [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0)' }], { duration: 600, delay: i * 90, easing: x.matches('.falhas') ? 'steps(24)' : 'steps(50)' })]),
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
export function whereami() {
  const links = [...document.querySelectorAll('.links a[href^="#"]')], of = { fazer: 'avaliar', saber: 'avaliar', stack: 'avaliar' };
  const io = new IntersectionObserver(es => es.forEach(e => {
    const l = links.find(a => a.hash === '#' + (of[e.target.id] || e.target.id));
    if (e.isIntersecting) links.forEach(a => a === l ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  }), { rootMargin: '-50% 0px -50% 0px' });
  document.querySelectorAll('main>section[id]').forEach(s => io.observe(s));
  cleanup.push(() => io.disconnect());
}
