// Junta as seis páginas de dist/ em uma só, em preview/, para mostrar antes de publicar.
// uso: npm run previa
import { readFileSync, writeFileSync, rmSync, cpSync, readdirSync } from 'node:fs';
const root = new URL('..', import.meta.url).pathname, dist = root + 'dist/', out = root + 'preview/';
const pagina = p => readFileSync(`${dist}${p}index.html`, 'utf8').replaceAll('/_astro/', 'arquivos/')
  .replace(/href="\/(?:pt\/)?#/g, 'href="#').replace(/href="\/(?:pt\/)?(?:trilha\/|path\/|historia\/|story\/)?"/g, 'href="#inicio"');
const corpo = p => pagina(p).match(/<body>([\s\S]*?)<script type="module"/)[1];

rmSync(out, { recursive: true, force: true });
cpSync(dist + '_astro', out + 'arquivos', { recursive: true }); // sem o _ inicial, que algumas hospedagens reservam
for (const f of readdirSync(out + 'arquivos')) if (f.endsWith('.js')) writeFileSync(`${out}arquivos/${f}`, `(() => {${readFileSync(`${out}arquivos/${f}`, 'utf8').replaceAll('/_astro/', 'arquivos/')}\n})();`); // script comum: abre até direto do disco
const busca = `<meta name="claude:search" content="Portfolio site of Vinícius Araújo, a senior AI engineer. Three projects with measured results and their errors, a career timeline, a case by case evaluation demo, a staged voice call that plays real audio with its spectrum drawn in squares, and a diagram of what crosses the company boundary with AI in the cloud, in a data centre or offline. A separate scroll story opens the PAiV line logo and adds one square per problem, from a ChatGPT demo to a full agent. In English and Portuguese. Cobalt blue, near-black and white, pixel lettering. Also called personal site, CV or resume page.">`;
const moldes = [['inicio-pt', 'pt/'], ['trilha-pt', 'pt/trilha/'], ['trilha-en', 'path/'], ['historia-pt', 'pt/historia/'], ['historia-en', 'story/']].map(([id, p]) => `<template id="${id}">${corpo(p)}</template>`).join('\n');
writeFileSync(out + 'index.html', pagina('')
  .replace('<script type="module" src=', '<script defer src=')
  .replace(/<title>[\s\S]*?<\/title>/, `<title>Portfólio Vinícius Araújo</title>\n${busca}`)
  .replace(/<link rel="(?:canonical|alternate|icon|apple-touch-icon)"[^>]*>|<meta (?:property="og:|name="twitter:)[^>]*>|<script type="application\/ld\+json">[\s\S]*?<\/script>/g, '')
  .replace('</head>', '<script defer src="preview.js"></script>\n</head>') // roda antes do script da página e guarda o HTML ainda intocado
  .replace('</body>', moldes + '\n</body>'));
writeFileSync(out + 'preview.js', `// Só na prévia: troca de idioma e de página sem navegar. No site final cada uma tem a própria URL.
{
const parts = {};
for (const id of ['inicio-pt', 'trilha-pt', 'trilha-en', 'historia-pt', 'historia-en']) parts[id] = document.getElementById(id).innerHTML;
const kids = () => [...document.body.children].filter(e => !/^(SCRIPT|TEMPLATE)$/.test(e.tagName));
parts['inicio-en'] = kids().map(e => e.outerHTML).join('');
let view = 'inicio', lang = 'en';
const here = () => [...document.querySelectorAll('section[id]')].filter(e => e.getBoundingClientRect().top < 90).pop();
const show = (v, l, y) => {
  view = v; lang = l;
  kids().forEach(n => n.remove());
  document.body.insertAdjacentHTML('afterbegin', parts[v + '-' + l]);
  document.documentElement.lang = l === 'pt' ? 'pt-BR' : 'en';
  portfolioInit();
  scrollTo({ top: y, behavior: 'instant' });
};
document.addEventListener('click', e => {
  const a = e.target.closest('a');
  if (!a) return;
  if (a.id === 'lang') {
    e.preventDefault();
    const s = here(), id = s && s.id, top = s && s.getBoundingClientRect().top;
    show(view, lang === 'pt' ? 'en' : 'pt', scrollY);
    if (id) scrollBy({ top: document.getElementById(id).getBoundingClientRect().top - top, behavior: 'instant' });
    document.getElementById('lang').focus({ preventScroll: true });
  } else if (a.dataset.page) {
    e.preventDefault();
    show(a.dataset.page, lang, 0);
  } else if (view !== 'inicio' && /^#./.test(a.getAttribute('href')) && !document.querySelector(a.getAttribute('href'))) {
    e.preventDefault();
    const id = a.getAttribute('href').slice(1);
    show('inicio', lang, 0);
    document.getElementById(id).scrollIntoView({ behavior: 'instant' });
  }
});
}
`);
console.log('ok: preview/');
