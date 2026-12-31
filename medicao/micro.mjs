// Cada micro-animação, com e sem movimento reduzido. uso: node medicao/micro.mjs [pasta]
import { servir, navegador } from './servidor.mjs';
const s = await servir(process.argv[2] || 'dist'), b = await navegador(), falhas = [];
const ver = (k, nome, ok, extra = '') => { console.log(`${ok ? 'ok    ' : 'FALHOU'} ${k.padEnd(9)} ${nome}${extra ? '  ' + extra : ''}`); if (!ok) falhas.push(nome); };
await Promise.all([['normal', 'no-preference'], ['reduzido', 'reduce']].map(async ([k, m]) => {
  const c = await b.newContext({ viewport: { width: 1364, height: 800 }, reducedMotion: m, permissions: ['clipboard-write', 'clipboard-read'] }), p = await c.newPage(), R = k === 'reduzido', erros = []; p.on('pageerror', e => erros.push(e.message));
  await p.goto(s.url + '/pt/'); await p.addStyleTag({ content: 'html{scroll-behavior:auto!important}' }); await p.waitForTimeout(500);
  const ir = async (q, fr = .5) => { await p.evaluate(([q, fr]) => { const r = document.querySelector(q).getBoundingClientRect(); scrollTo(0, scrollY + r.top - innerHeight * fr); }, [q, fr]); };
  const anim = q => p.evaluate(q => [...document.querySelectorAll(q)].flatMap(e => e.getAnimations({ subtree: true })).filter(a => a.playState === 'running' && a.effect.getTiming().duration > 0).length, q);
  const espera = q => p.evaluate(q => document.querySelectorAll(q).length, q);
  ver(k, 'nada recolhido com movimento reduzido, algo recolhido sem ele', R ? await espera('.wait') === 0 : await espera('.wait') > 20, await espera('.wait') + ' recolhidos');
  for (const [q, n, fr] of [['.path li:nth-child(5) .track', 'barras da trajetória', .7], ['.rules', 'fios dos princípios', .6], ['.talk h2', 'peso do título do contato', .6]]) { await ir(q, fr); await p.waitForTimeout(90); const a = await anim(q); await p.waitForTimeout(900); const w = await p.evaluate(q => document.querySelectorAll(q + ' .wait').length, q); ver(k, n, (R ? a === 0 : a > 0) && w === 0, `${a} em movimento, ${w} por abrir`); }
  await p.hover('.links a'); await p.waitForTimeout(R ? 30 : 260); ver(k, 'fio do menu desenhado', await p.evaluate(() => { const t = getComputedStyle(document.querySelector('.links a'), '::after').transform; return t === 'none' || t === 'matrix(1, 0, 0, 1, 0, 0)'; }));
  for (const [q, l] of [['#projetos', '#projetos'], ['#avaliar', '#avaliar'], ['#saber', '#avaliar'], ['#stack', '#avaliar'], ['#sobre', '#sobre']]) { await ir(q, .3); await p.waitForTimeout(120); const a = await p.evaluate(() => [...document.querySelectorAll('.links [aria-current]')].map(e => e.hash).join()); ver(k, `menu marca ${q}`, a === (l || ''), a || 'nada'); }
  await ir('#versions', .3); await p.waitForTimeout(700); await p.locator('label:has(#version-a)').click(); await p.waitForTimeout(40);
  const g = await p.evaluate(() => ({ mudaram: [...document.querySelectorAll('#grid i')].filter(e => e.getAnimations().length).length, saindo: document.querySelectorAll('#grid .gone').length })); await p.waitForTimeout(500);
  ver(k, 'grade: só os quadrados que mudaram', R ? g.saindo === 0 : g.mudaram > 5 && g.mudaram < 25, g.mudaram + ' de 60'); ver(k, 'totais certos depois da troca', await p.evaluate(() => [...document.querySelectorAll('#grid b')].map(e => e.textContent).join()) === '11/15,11/15,12/15,15/15');
  await ir('#peri', .4); await p.waitForTimeout(400); await p.locator('label:has(#place-casa)').click(); await p.waitForTimeout(320); ver(k, 'fronteira: texto antigo sai, novo entra', await p.evaluate(() => { const v = q => getComputedStyle(document.querySelector(q)); return ['#tell', '#leaves'].every(q => v(q + ' [data-v=casa]').opacity === '1' && v(q + ' [data-v=nuvem]').visibility === 'hidden'); }));
  const troca = await p.evaluate(async () => { // só o que mudou se destaca, e quem recua continua legível
    await new Promise(r => setTimeout(r, 350));
    const lum = c => { const [r, g, b] = c.match(/[\d.]+/g).map(x => { x /= 255; return x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
    return { mudou: [...document.querySelectorAll('#peri .mudou h3')].map(e => e.textContent).join(), aviso: document.getElementById('shift').textContent, menor: Math.min(...[...document.querySelectorAll('#peri :is(h3,p)')].map(e => 1.05 / (lum(getComputedStyle(e).color) + .05))) };
  });
  ver(k, 'fronteira: destaca só o que mudou', troca.mudou === 'Busca,Modelo,Infraestrutura' && troca.aviso.startsWith('Mudaram 3 de 7'), troca.mudou); ver(k, 'fronteira: texto recuado legível', troca.menor >= 4.5, troca.menor.toFixed(2) + ':1');
  await ir('.player', .6); await p.locator('label:has(#tongue-es)').click(); await p.waitForTimeout(R ? 60 : 360); ver(k, 'idioma: preenchimento chega ao escolhido', await p.evaluate(() => { const l = document.querySelector('label:has(#tongue-es)'), b = document.querySelector('.player .pick'), x = new DOMMatrix(getComputedStyle(b, '::before').transform).e; return Math.abs(b.getBoundingClientRect().left + x - l.getBoundingClientRect().left) < 1.5 && getComputedStyle(l).backgroundColor === 'rgb(255, 255, 255)'; }));
  const bot = await p.evaluate(() => [...document.querySelectorAll('#contato .acts>*')].map(e => [e.querySelectorAll('svg').length, e.href || 'sem link'])); ver(k, 'contato: cada botão tem um ícone e um destino diferente', bot.length > 1 && bot.every(b => b[0] === 1) && new Set(bot.map(b => b[1])).size === bot.length, bot.length + ' botões');
  await p.evaluate(() => scrollTo(0, document.body.scrollHeight)); await p.waitForTimeout(300); await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 400) { scrollTo(0, y); await new Promise(r => setTimeout(r, 30)); } }); await p.waitForTimeout(700); ver(k, 'nada fica recolhido depois de rolar tudo', await espera('.wait') === 0); ver(k, 'sem erros', !erros.length, erros.join());
  await c.close();
}));
for (const w of [320, 390, 820]) { // o preenchimento do idioma cobre exatamente o botão escolhido, também no celular
  const p = await b.newPage({ viewport: { width: w, height: 800 } }); await p.goto(s.url + '/'); await p.waitForTimeout(400);
  const d = []; for (const l of ['pt', 'es']) { await p.locator(`label:has(#tongue-${l})`).click(); await p.waitForTimeout(400); d.push(await p.evaluate(l => { const r = document.querySelector(`label:has(#tongue-${l})`).getBoundingClientRect(), k = document.querySelector('.player .pick'), q = getComputedStyle(k, '::before'); return Math.max(Math.abs(k.getBoundingClientRect().left + new DOMMatrix(q.transform).e - r.left), Math.abs(parseFloat(q.width) - r.width)); }, l)); }
  ver(w + ' px', 'idioma cobre o botão', d.every(x => x < 1.5), d.map(x => x.toFixed(1)).join(' e ') + ' px de erro'); await p.close();
}
console.log(falhas.length ? `${falhas.length} falharam` : 'tudo certo'); await b.close(); s.fechar(); process.exit(falhas.length ? 1 : 0);
