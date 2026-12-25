// Monta a página 7 vezes sem recarregar e confere que nada duplica nem sobra depois de desmontar.
// uso: node medicao/vida.mjs [pasta]
import { servir, navegador } from './servidor.mjs';
const s = await servir(process.argv[2] || 'dist'), b = await navegador(), p = await b.newPage(), erros = []; p.on('pageerror', e => erros.push(e.message));
await p.addInitScript(() => { // conta ouvintes vivos, inclusive os soltos por AbortSignal
  const vivos = window.__vivos = new Set(), add = EventTarget.prototype.addEventListener, rem = EventTarget.prototype.removeEventListener;
  EventTarget.prototype.addEventListener = function (t, f, o) { if (o?.signal instanceof AbortSignal) { const k = { t }; vivos.add(k); add.call(o.signal, 'abort', () => vivos.delete(k)); } return add.call(this, t, f, o); };
  EventTarget.prototype.removeEventListener = function (...a) { return rem.apply(this, a); };
  window.__play = 0; const pl = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { window.__play++; return pl.call(this); };
});
await p.goto(s.url + '/'); await p.waitForTimeout(600);
const conta = () => p.evaluate(() => ({ ouvintes: window.__vivos.size, seletores: document.querySelectorAll('.pick').length, falas: document.querySelectorAll('#turns li').length, botoes: document.querySelectorAll('.regen').length, canvas: document.querySelectorAll('canvas').length }));
const um = await conta(); for (let i = 0; i < 7; i++) await p.evaluate(() => portfolioInit());
await p.waitForTimeout(300); const oito = await conta(); await p.click('#play'); await p.waitForTimeout(500);
const tocou = await p.evaluate(() => [window.__play, document.getElementById('voz').paused]); await p.evaluate(() => portfolioDestroy()); const fim = await conta();
const certo = JSON.stringify(um) === JSON.stringify(oito) && tocou[0] === 1 && !tocou[1] && fim.ouvintes === 0 && !erros.length;
console.log('uma vez', um, '\noito vezes', oito, '\num clique em tocar gerou', tocou[0], 'chamada', '\ndepois de desmontar', fim.ouvintes, 'ouvintes', '\nerros', erros, '\n' + (certo ? 'OK' : 'FALHOU'));
await b.close(); s.fechar(); process.exit(certo ? 0 : 1);
