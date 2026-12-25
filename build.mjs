// node build.mjs            gera dist/ (site final: / em português, /en/ em inglês)
// node build.mjs --preview  gera preview/ (uma página só, com troca de idioma embutida)
import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync, existsSync } from 'node:fs';
const root = new URL('.', import.meta.url).pathname, src = root + 'src/';
const site = JSON.parse(readFileSync(src + 'site.json', 'utf8'));
const tpl = readFileSync(src + 'template.html', 'utf8');
const trailTpl = readFileSync(src + 'trilha.html', 'utf8');
const { fases } = JSON.parse(readFileSync(src + 'trilha.json', 'utf8'));
const preview = process.argv.includes('--preview');
const out = root + (preview ? 'preview/' : 'dist/');
const url = site.url.replace(/\/+$/, '');
const photo = ['foto.jpg', 'foto.webp', 'foto.png'].find(f => existsSync(src + 'assets/' + f));

// Páginas do site: endereço, título e descrição em cada idioma
const HOME = {
  path: { pt: '/', en: '/en/' },
  title: { pt: 'Vinícius Araújo | Engenheiro de IA sênior, LLM e RAG', en: 'Vinícius Araújo | Senior AI Engineer, LLM Agents and RAG' },
  desc: { pt: 'Vinícius Araújo, engenheiro de IA sênior em Goiânia. Agentes LLM, RAG, avaliação e MCP: o que o agente pode saber, fazer e como descobrir quando erra.', en: 'Vinícius Araújo, senior AI engineer in Brazil. LLM agents, RAG, evaluation and MCP: what agents can know, what they can do, and how to tell when they fail.' },
};
const TRAIL = {
  path: { pt: '/trilha/', en: '/en/path/' },
  title: { pt: 'Trilha profissional e habilidades | Vinícius Araújo', en: 'Career path and skills | Vinícius Araújo' },
  desc: { pt: 'As habilidades de Vinícius Araújo, trabalho a trabalho: do sistema elétrico ao full stack e, desde 2024, agentes de IA, RAG, avaliação e MLOps.', en: 'Vinícius Araújo’s skills, job by job: from the power grid to full stack and, since 2024, AI agents, RAG, evaluation and MLOps.' },
};
// o CSS vai dentro da página: a primeira pintura não espera um segundo pedido
const css = readFileSync(src + 'style.css', 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s*\n\s*/g, '');
const pick = (s, l) => s.replace(/\[\[([\s\S]*?)\|\|([\s\S]*?)\]\]/g, (_, pt, en) => l === 'pt' ? pt : en);

function slot(l, base) {
  if (photo) return `<img src="${base}assets/${photo}" alt="[[Retrato de Vinícius Araújo||Portrait of Vinícius Araújo]]" width="1400" height="1400" loading="lazy">`;
  // Sem foto: o logo PAiV no lugar do retrato.
  return '<svg viewBox="-250 -650 1967 2136" fill="none" stroke="currentColor" stroke-width="52" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M97 716V121H322A175 199.5 0 0 1 322 520H290M97 520H205M447 716L690 120 932 716M602 520H776M816 185L1032 716M893 120L1130 716 1370 120M789 123v.1"/></svg>' +
    (preview ? '<p>[[Sua foto entra aqui||Your photo goes here]]</p>' : '');
}

function seo(l, pg) {
  const here = url && url + pg.path[l];
  const person = {
    '@context': 'https://schema.org', '@type': 'ProfilePage', inLanguage: l === 'pt' ? 'pt-BR' : 'en', ...(here && { url: here }),
    mainEntity: pg === TRAIL ? { '@type': 'Person', name: 'Vinícius Araújo', ...(url && { '@id': url + '/#person', url: url + '/' }) } : {
      '@type': 'Person', name: 'Vinícius Araújo', alternateName: ['Vinícius Prates Araújo', 'PAVincius'],
      jobTitle: l === 'pt' ? 'Engenheiro de IA sênior' : 'Senior AI Engineer', description: pg.desc[l],
      ...(url && { '@id': url + '/#person', url: url + '/' }), ...(url && photo && { image: `${url}/assets/${photo}` }),
      sameAs: [site.linkedin, site.github],
      worksFor: ['Azos', 'MaCall', 'Nebuloz', 'Centro de Excelência em Inteligência Artificial (CEIA)'].map(name => ({ '@type': 'Organization', name })),
      alumniOf: ['Universidade Federal de Goiás', 'Instituto Federal de Goiás'].map(name => ({ '@type': 'CollegeOrUniversity', name })),
      knowsAbout: ['LLM agents', 'Retrieval-augmented generation', 'LLM evaluation', 'Model Context Protocol', 'MLOps'],
      knowsLanguage: ['pt-BR', 'en', 'fr'],
      address: { '@type': 'PostalAddress', addressLocality: 'Goiânia', addressRegion: 'GO', addressCountry: 'BR' },
    },
  };
  const tags = [];
  if (url) tags.push(
    `<link rel="canonical" href="${here}">`,
    `<link rel="alternate" hreflang="pt-BR" href="${url}${pg.path.pt}">`,
    `<link rel="alternate" hreflang="en" href="${url}${pg.path.en}">`,
    `<link rel="alternate" hreflang="x-default" href="${url}${pg.path.en}">`,
    `<meta property="og:url" content="${here}">`,
    `<meta property="og:image" content="${url}/assets/og-${l}.png">`,
    `<meta property="og:image:width" content="1200">`, `<meta property="og:image:height" content="630">`,
    `<meta property="og:image:alt" content="${pg.title[l]}">`);
  tags.push(
    `<meta property="og:type" content="profile">`, `<meta property="og:site_name" content="Vinícius Araújo">`,
    `<meta property="og:title" content="${pg.title[l]}">`, `<meta property="og:description" content="${pg.desc[l]}">`,
    `<meta property="og:locale" content="${l === 'pt' ? 'pt_BR' : 'en_US'}">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<script type="application/ld+json">${JSON.stringify(person)}</script>`);
  return tags.join('\n');
}

// A trilha é desenhada a partir de src/trilha.json
const both = ([pt, en]) => `[[${pt}||${en}]]`;
const phases = () => fases.map(f => `      <li>
        <div><h2>${both([f.nome].flat().length > 1 ? f.nome : [f.nome, f.nome])}</h2><p class="role">${both(f.papel)}</p><p>${both(f.quando)}</p><p>${both(f.texto)}</p></div>
        <ul class="bars" style="--s:${f.inicio};--e:${f.fim};--c:var(--${f.ia ? 'campo' : 'ink'})">
${f.habilidades.map(h => `          <li><span>${both(h)}</span><div aria-hidden="true"><b></b>${f.fim < 120 ? '<i></i>' : ''}</div></li>`).join('\n')}
        </ul>
      </li>`).join('\n');

function page(l, pg = HOME) {
  const trail = pg === TRAIL, base = preview ? '' : '../'.repeat(pg.path[l].split('/').length - 2);
  const to = path => preview ? '#inicio' : (base + path.slice(1)) || './';
  const v = {
    title: preview ? 'Portfólio Vinícius Araújo' : pg.title[l], desc: pg.desc[l], base, linkedin: site.linkedin, email: site.email, nebuloz: site.nebuloz, github: site.github, photo: slot(l, base),
    alt: to(pg.path[l === 'pt' ? 'en' : 'pt']), trail: to(TRAIL.path[l]), seo: preview ? '' : seo(l, pg),
    preview: '', years: Array.from({ length: 10 }, (_, i) => `<i>${2017 + i}</i>`).join(''), phases: phases(),
    search: preview ? '<meta name="claude:search" content="Portfolio site of Vinícius Araújo, a senior AI engineer. A scroll story opens the PAiV line logo and adds one square per problem, yellow, red, then green, from a ChatGPT demo to a full agent, with the questions executives ask. A diagram of what crosses the company boundary with AI in the cloud, in a data centre or offline, a staged voice call that plays real audio with its spectrum drawn in squares, and a case by case evaluation demo, plus services, projects, career and a skills timeline, in Portuguese and English. Cobalt blue, near-black and white, pixel lettering. Also called personal site, CV or resume page.">' : '',
  };
  // A trilha usa o mesmo topo e rodapé; os links do menu voltam para a página inicial.
  let html = trail ? tpl.replace(/(<main[^>]*>)[\s\S]*(<\/main>)/, (_, a, b) => a + '\n' + trailTpl + b) : tpl;
  if (trail) html = html.replace(/href="#(?!conteudo)/g, `href="${preview ? '' : to(HOME.path[l])}#`);
  if (!preview) html = html.replace('<link rel="stylesheet" href="{{base}}style.css">', () => `<style>${css.replaceAll('url(fonts/', `url(${base}fonts/`)}</style>`);
  return pick(html.replace(/\{\{(\w+)\}\}/g, (_, k) => { if (!(k in v)) throw new Error(`Falta {{${k}}} no build`); return v[k]; }), l);
}

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
for (const f of preview ? ['style.css', 'main.js'] : ['main.js']) cpSync(src + f, out + f);
cpSync(src + 'fonts', out + 'fonts', { recursive: true });
cpSync(src + 'assets', out + 'assets', { recursive: true, filter: f => !preview || !/og-\w+\.png$/.test(f) });
if (preview) {
  const body = h => h.match(/<body>([\s\S]*?)<script src=/)[1];
  const swap = `<template id="home-en">${body(page('en'))}</template>
<template id="trail-pt">${body(page('pt', TRAIL))}</template>
<template id="trail-en">${body(page('en', TRAIL))}</template>`;
  // preview.js vem no <head> para rodar antes do main.js e guardar a página ainda intocada
  writeFileSync(out + 'index.html', page('pt').replace('</head>', '<script defer src="preview.js"></script>\n</head>').replace('</body>', swap + '\n</body>'));
  writeFileSync(out + 'preview.js', `// Só na prévia: troca de idioma e de página sem navegar. No site final cada uma tem a própria URL.
{
const parts = {};
for (const id of ['home-en', 'trail-pt', 'trail-en']) parts[id] = document.getElementById(id).innerHTML;
const kids = () => [...document.body.children].filter(e => !/^(SCRIPT|TEMPLATE)$/.test(e.tagName));
parts['home-pt'] = kids().map(e => e.outerHTML).join('');
let view = 'home', lang = 'pt';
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
    show('trail', lang, 0);
  } else if (view === 'trail' && /^#(?!conteudo)/.test(a.getAttribute('href'))) {
    e.preventDefault();
    const id = a.getAttribute('href').slice(1);
    show('home', lang, 0);
    document.getElementById(id).scrollIntoView({ behavior: 'instant' });
  }
});
}
`);
} else {
  for (const pg of [HOME, TRAIL]) for (const l of ['pt', 'en']) {
    mkdirSync(out + pg.path[l], { recursive: true });
    writeFileSync(out + pg.path[l] + 'index.html', page(l, pg));
  }
  writeFileSync(out + 'robots.txt', 'User-agent: *\nAllow: /\n' + (url ? `\nSitemap: ${url}/sitemap.xml\n` : ''));
  if (url) {
    const alts = pg => [['pt-BR', 'pt'], ['en', 'en'], ['x-default', 'en']].map(([h, l]) => `<xhtml:link rel="alternate" hreflang="${h}" href="${url}${pg.path[l]}"/>`).join('');
    const urls = [HOME, TRAIL].flatMap(pg => ['pt', 'en'].map(l => `<url><loc>${url}${pg.path[l]}</loc>${alts(pg)}</url>`));
    writeFileSync(out + 'sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`);
  } else console.log('Aviso: "url" vazia em src/site.json. Canonical, hreflang, og:image e sitemap ficam de fora até você preencher.');
}
console.log('ok:', out, photo ? `(foto: ${photo})` : '(sem foto)');
