import ptSom from '../assets/voz/pt.mp3?url';
import ptDesenho from '../assets/voz/pt.json?url';
import enSom from '../assets/voz/en.mp3?url';
import enDesenho from '../assets/voz/en.json?url';
import esSom from '../assets/voz/es.mp3?url';
import esDesenho from '../assets/voz/es.json?url';
import { BRANCO, CAMPO, calm, cleanup, hear, radios } from './base.js';
const VOZ = { pt: { som: ptSom, desenho: ptDesenho }, en: { som: enSom, desenho: enDesenho }, es: { som: esSom, desenho: esDesenho } };
/* ---------- a ligação, com o áudio de verdade ----------
   Toca assets/voz/<idioma>.mp3. O desenho vem pronto em <idioma>.json, calculado das duas vozes separadas por
   scripts/espectro.mjs: cada coluna é um instante, cada linha uma faixa de frequência.
   Para trocar a gravação: veja "Trocar as vozes" no README. */
const BANDS = 14;

export function call(pt) {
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
      const { vozes } = await (await fetch(VOZ[t].desenho)).json();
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
    audio.src = VOZ[t].som;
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
  audio.src = VOZ[tongue].som;
  const near = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { near.disconnect(); load(tongue); } }, { rootMargin: '900px' });
  near.observe(cv);
  const ro = new ResizeObserver(draw);
  ro.observe(cv);
  cleanup.push(() => { audio.pause(); near.disconnect(); ro.disconnect(); cancelAnimationFrame(raf); });
  set(cur); say();
}
