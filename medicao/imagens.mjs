// Compara duas versões do site, pixel a pixel: 4 páginas em 4 larguras, com movimento reduzido.
// uso: node medicao/imagens.mjs pasta-antiga pasta-nova [seletor a ignorar; os fundos de pixels mudam a cada abertura: "#wave,canvas"]
import { servir, navegador } from './servidor.mjs';
const [A, B, fora] = process.argv.slice(2), b = await navegador(), sa = await servir(A), sb = await servir(B), PEDACO = 4000;
const abrir = async (s, w, url) => { const c = await b.newContext({ viewport: { width: w, height: 900 }, reducedMotion: 'reduce' }), p = await c.newPage(); await p.goto(s.url + url); await p.evaluate(() => document.fonts.ready); await p.addStyleTag({ content: `*,*::before,*::after{transition:none!important;animation:none!important}${fora ? fora + '{visibility:hidden!important}' : ''}` }); await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 700) { scrollTo(0, y); await new Promise(r => setTimeout(r, 25)); } await Promise.all([...document.images].map(i => i.decode().catch(() => {}))); scrollTo(0, 0); }); await p.waitForTimeout(400); return p; };
const comparar = (p, x, y) => p.evaluate(async ([x, y]) => { const ler = async s => { const i = await createImageBitmap(await (await fetch('data:image/png;base64,' + s)).blob()), c = new OffscreenCanvas(i.width, i.height), g = c.getContext('2d'); g.drawImage(i, 0, 0); return g.getImageData(0, 0, i.width, i.height).data; }; const [a, b] = await Promise.all([ler(x), ler(y)]); let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 12) n++; return n; }, [x, y]);
const folha = await b.newPage(), casos = [390, 900, 1080, 1440].flatMap(w => ['/', '/en/', '/trilha/', '/en/path/'].map(u => [w, u])); let ruins = 0;
const um = async ([w, url]) => {
  const [p, q] = await Promise.all([abrir(sa, w, url), abrir(sb, w, url)]), alt = x => x.evaluate(() => document.documentElement.scrollHeight), [h, k] = [await alt(p), await alt(q)]; let dif = 0;
  for (let y = 0; y < Math.min(h, k); y += PEDACO) { const o = { fullPage: true, clip: { x: 0, y, width: w, height: Math.min(PEDACO, Math.min(h, k) - y) } }, [i, j] = await Promise.all([p.screenshot(o), q.screenshot(o)]); if (!i.equals(j)) dif += await comparar(folha, i.toString('base64'), j.toString('base64')); }
  if (dif || h !== k) ruins++; await p.context().close(); await q.context().close(); return `${w} ${url}: ${dif} pixels diferentes${h !== k ? `, altura ${h} e ${k}` : ''}`;
};
for (let i = 0; i < casos.length; i += 4) (await Promise.all(casos.slice(i, i + 4).map(um))).forEach(l => console.log(l));
console.log(ruins ? `${ruins} de 16 mudaram` : '16 imagens iguais'); await b.close(); sa.fechar(); sb.fechar();
