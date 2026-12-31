# pavincius.dev

Site estático em [Astro](https://astro.build), sem biblioteca no navegador. Precisa do Node 22.23.4 ou mais novo.

```bash
npm ci
```

```bash
npm run dev
```

`npm run dev` abre o site em `localhost:4321` e atualiza sozinho. `npm run build` gera `dist/`: inglês em `/`, `/path/` e `/story/`, português em `/pt/`, `/pt/trilha/` e `/pt/historia/`, mais sitemap e robots.txt. Os endereços antigos (`/en/`, `/en/path/` e `/trilha/`) são redirecionados em `vercel.json`.

## Como está organizado

| Pasta | O que tem |
|---|---|
| `src/pages/` | Os seis endereços, o sitemap e o robots.txt |
| `src/components/` | Uma seção por arquivo; `Inicio.astro` diz a ordem delas |
| `src/layouts/Base.astro` | O que toda página repete: cabeçalho, topo, rodapé e script |
| `src/scripts/` | O JavaScript de cada seção; `pagina.js` liga tudo |
| `src/lib/` | Idiomas, endereços e textos de busca |
| `src/styles/global.css` | Todo o CSS |

## O que mudar e onde

| O quê | Onde |
|---|---|
| Domínio, e-mail, LinkedIn, GitHub | `src/site.json` (se o domínio mudar, troque também em `vercel.json`) |
| Número do WhatsApp | `whatsapp` em `src/site.json`, só dígitos com o 55 na frente; vazio, o botão não aparece no site |
| Currículo | ponha o arquivo em `public/` e o caminho em `curriculo`, em `src/site.json`; vazio, o botão da abertura vira "Falar comigo" |
| Itens do menu | `secoes` em `src/components/Topo.astro`, na ordem da página |
| Habilidades de cada trabalho (página da trilha) | `src/trilha.json` |
| Textos | o componente da seção em `src/components/`, no formato `t('português', 'inglês')` |
| Título e descrição nas buscas | `src/lib/site.ts` |
| Título da abertura: palavras que se alternam | `WORDS` em `src/scripts/titulo.js`; a maior palavra também vai em `data-max` no `src/components/Abertura.astro` |
| Página da história do piloto: textos | `#steps` em `src/components/Paiv.astro` |
| Página da história do piloto: quem entra, quebra e conserta em cada etapa | `STAGES` em `src/scripts/paiv.js` |
| Seção "O que o agente de IA pode saber": as três posições | textos com `data-v` em `src/components/Saber.astro` |
| Dados da demo de avaliação | `src/scripts/avaliacao.js` |
| Player da seção de voz: legendas e tempos | `CALLS` em `src/scripts/ligacao.js` |
| Player da seção de voz: áudio | `src/assets/voz/<idioma>.mp3` é o que toca; `<idioma>.json` é o desenho do espectro |
| Projetos: textos e números medidos | `src/components/Projetos.astro`; os números saem dos resultados em cada repositório |
| Fim da história do piloto | `src/components/Historia.astro` |
| Botões de contato | `src/components/Contato.astro`; o e-mail sai de `src/site.json` |
| Fundo de pixels da abertura e o convite | texto em `#peek`, no `src/components/Abertura.astro`; desenho em `src/scripts/fundo.js` |
| Cores | topo de `src/styles/global.css` |
| Foto do "Sobre mim" | `src/assets/foto.jpg`. Para trocar, salve por cima com pelo menos 1400 px de altura; os tamanhos menores saem sozinhos |

`npm run previa` gera `preview/`, uma página só com as seis telas embutidas, para mostrar antes de publicar.

As imagens de compartilhamento são `public/assets/cartao-pt.png` e `cartao-en.png`. Se mudar a abertura, refaça as duas e troque o nome do arquivo: as redes e o navegador guardam a imagem antiga.

O ícone do site sai de `src/icone.svg`. Se mudar o desenho, rode `node scripts/icones.mjs`, que refaz os arquivos em `public/`.

Fonte: Host Grotesk, licença OFL (`src/fonts/OFL-host-grotesk.txt`).

## Trocar as vozes

As vozes foram geradas em [elevenlabs.io](https://elevenlabs.io) (Rafaella e Theo, modelo multilíngue v2), no plano gratuito, que não dá licença comercial e exige esse crédito em conteúdo publicado. Antes de pôr o site no ar, gere de novo em um plano pago ou use gravações suas.

1. Salve cada voz separada em `src/voz/<idioma>-agente.mp3` e `src/voz/<idioma>-cliente.mp3`, com a mesma duração.
2. Salve a mistura das duas em `src/assets/voz/<idioma>.mp3`.
3. Rode `node scripts/espectro.mjs` (precisa do ffmpeg) para refazer o desenho.
4. Acerte as falas e os tempos em `CALLS`, em `src/scripts/ligacao.js`.

## Medir antes de mudar

Os scripts de `medicao/` precisam só do Playwright (`npm i -D playwright`). A versão de referência é o commit `757e065`; gere a pasta dela e compare com a nova.

| Comando | O que prova |
|---|---|
| `node medicao/tempo.mjs referencia dist` | Primeira pintura, nome desenhado, bloqueio e peso em um celular simulado |
| `node medicao/imagens.mjs referencia dist "#wave,canvas"` | 24 capturas iguais pixel a pixel (6 páginas em 4 larguras), sem os fundos de pixels, que mudam a cada abertura |
| `node medicao/micro.mjs` | Cada micro-animação, com e sem movimento reduzido |
| `node medicao/voz.mjs` | O player toca, se despede e volta ao repouso nos três idiomas |
| `node medicao/vida.mjs` | A página pode ser montada várias vezes sem duplicar botão nem áudio |

Em 24 de dezembro de 2026, com o CSS dentro da página e o espectro calculado na geração, a primeira pintura foi de 1.644 para 936 ms.

Na passagem para o Astro, em 25 de dezembro de 2026, as 16 capturas ficaram iguais, fora o fundo animado (`.field`) e as duas imagens, que passaram a ter versões menores. A velocidade é a mesma. A primeira carga caiu de 55,8 para 50,5 KB.
