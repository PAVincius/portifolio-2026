export const CAMPO = '#1d46ff', ERRO = '#ff8a6b', BRANCO = '#fff';
export const calm = matchMedia('(prefers-reduced-motion:reduce)');
export const rand = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export let cleanup = [], life = new AbortController();
// todo ouvinte passa por aqui; portfolioDestroy solta todos juntos, e chamar portfolioInit de novo não duplica nada
export const hear = (el, type, fn, opts) => el.addEventListener(type, fn, { ...opts, signal: life.signal });

/* ---------- micro-animações ----------
   Uma regra só: ou um quadrado muda de estado, ou uma linha é desenhada. Usa a API de animação do próprio navegador.
   Nada começa escondido no HTML: só o que ainda está abaixo da tela é recolhido, e volta sozinho ao entrar. */
export const OUTFAST = 'cubic-bezier(.23,1,.32,1)', TRAVEL = 'cubic-bezier(.33,0,.2,1)';
export function move(e, frames, opts) { return e.animate(frames, calm.matches ? { duration: 0 } : { fill: 'backwards', ...opts }); }
export function radios(box, name, items, value, onChange) {
  box.querySelectorAll('.pick').forEach(e => e.remove());
  const div = document.createElement('div');
  div.className = 'pick';
  div.innerHTML = items.map(([v, label]) =>
    `<label><input type="radio" name="${name}" id="${name}-${v}" value="${v}"${v === value ? ' checked' : ''}>${label}</label>`).join('');
  hear(div, 'change', e => onChange(e.target.value));
  box.append(div);
}

export function destroy() {
  cleanup.forEach(f => f());
  cleanup = [];
  life.abort();
  life = new AbortController();
}
