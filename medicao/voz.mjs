// O player nos três idiomas: toca, chega à despedida, volta ao repouso e só baixa o idioma pedido. uso: node medicao/voz.mjs [pasta]
import { servir, navegador } from './servidor.mjs';
const s = await servir(process.argv[2] || 'dist'), b = await navegador(), falhas = [];
const FIM = { pt: 'Até logo', en: 'Goodbye', es: 'Hasta luego' };
await Promise.all(Object.entries(FIM).map(async ([l, fim]) => {
  const p = await b.newPage({ viewport: { width: 1364, height: 800 } }), rede = [], erros = [];
  p.on('pageerror', e => erros.push(e.message)); p.on('request', r => { const m = r.url().match(/\/(\w\w)[^/]*\.(mp3|json)$/); if (m) rede.push(m[1] + '.' + m[2]); });
  await p.goto(s.url + (l === 'en' ? '/en/' : '/')); await p.addStyleTag({ content: 'html{scroll-behavior:auto!important}' });
  await p.evaluate(() => document.getElementById('wave').scrollIntoView({ block: 'center' })); await p.waitForTimeout(500);
  if (l === 'es') { await p.locator('label:has(#tongue-es)').click(); await p.waitForTimeout(500); }
  const antes = rede.length; await p.click('#play'); await p.waitForTimeout(700);
  const tocando = await p.getAttribute('#play', 'aria-label'), c = await p.locator('#wave').boundingBox();
  await p.mouse.click(c.x + c.width * .93, c.y + c.height / 2); await p.waitForTimeout(500);
  const fala = await p.textContent('#cap'); await p.waitForTimeout(3500);
  const repouso = await p.getAttribute('#play', 'aria-label'), tempo = (await p.textContent('#time')).trim(), idiomas = [...new Set(rede.map(x => x.slice(0, 2)))].join();
  const ok = /Pausar|Pause/.test(tocando) && fala.includes(fim) && /Tocar|Play/.test(repouso) && !erros.length && (l === 'es' || idiomas === l);
  console.log(ok ? 'ok    ' : 'FALHOU', l, `| ${tocando} | ${fala.slice(-34)} | no fim: ${repouso}, ${tempo} | baixou ${[...new Set(rede)].join(' ')} (antes do clique ${antes})`, erros.join()); if (!ok) falhas.push(l);
}));
console.log(falhas.length ? 'falhou: ' + falhas : 'tudo certo'); await b.close(); s.fechar(); process.exit(falhas.length ? 1 : 0);
