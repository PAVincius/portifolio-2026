// Primeira carga em um celular simulado: tela de 412 x 823, processador 4x mais lento, rede "Slow 4G", cache vazio.
// uso: node medicao/tempo.mjs dist [outra-pasta ...]     VEZES=5 por padrão; a primeira rodada é descartada
import { servir, navegador } from './servidor.mjs';
const pastas = process.argv.slice(2), VEZES = +(process.env.VEZES || 5), b = await navegador(), r = {};
const sites = await Promise.all(pastas.map(servir));
const sonda = () => {
  const m = window.__m = { fcp: 0, lcp: 0, cls: 0, longas: [], nome: 0 };
  new PerformanceObserver(l => l.getEntries().forEach(e => { if (e.name === 'first-contentful-paint') m.fcp = e.startTime; })).observe({ type: 'paint', buffered: true });
  new PerformanceObserver(l => l.getEntries().forEach(e => { m.lcp = e.startTime; })).observe({ type: 'largest-contentful-paint', buffered: true });
  new PerformanceObserver(l => l.getEntries().forEach(e => { if (!e.hadRecentInput) m.cls += e.value; })).observe({ type: 'layout-shift', buffered: true });
  new PerformanceObserver(l => l.getEntries().forEach(e => m.longas.push(Math.round(e.duration)))).observe({ type: 'longtask', buffered: true });
  const f = CanvasRenderingContext2D.prototype.fillRect;
  CanvasRenderingContext2D.prototype.fillRect = function (...a) { if (!m.nome && this.canvas.id === 'mark') m.nome = performance.now(); return f.apply(this, a); };
};
for (let v = 0; v <= VEZES; v++) for (let i = 0; i < pastas.length; i++) {
  const c = await b.newContext({ viewport: { width: 412, height: 823 }, deviceScaleFactor: 1.75, isMobile: true, hasTouch: true }), p = await c.newPage(), d = await c.newCDPSession(p);
  await p.addInitScript(sonda); await d.send('Network.enable');
  let kb = 0, n = 0; d.on('Network.loadingFinished', e => { kb += e.encodedDataLength; n++; });
  await d.send('Network.emulateNetworkConditions', { offline: false, latency: 562.5, downloadThroughput: 1.44e6 / 8, uploadThroughput: 675e3 / 8 });
  await d.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await p.goto(sites[i].url + '/', { waitUntil: 'load' }); await p.waitForTimeout(2500);
  const m = await p.evaluate(() => ({ ...window.__m, longas: undefined, bloqueio: window.__m.longas.reduce((a, d) => a + Math.max(0, d - 50), 0), maior: Math.max(0, ...window.__m.longas) }));
  if (v) (r[pastas[i]] ??= []).push({ ...m, kb: kb / 1000, n }); await c.close();
}
const med = a => a.sort((x, y) => x - y)[a.length >> 1];
for (const p of pastas) { const k = (c, f = Math.round) => { const a = r[p].map(m => m[c]); return `${f(med([...a]))} [${f(Math.min(...a))} a ${f(Math.max(...a))}]`; };
  console.log(`${p}\n  primeira pintura ${k('fcp')} ms | maior elemento ${k('lcp')} ms | nome desenhado ${k('nome')} ms | bloqueio ${k('bloqueio')} ms | salto ${k('cls', x => +x.toFixed(4))} | ${k('kb', x => +x.toFixed(1))} KB em ${med(r[p].map(m => m.n))} pedidos`); }
await b.close(); sites.forEach(s => s.fechar());
