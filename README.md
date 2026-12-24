# pavincius.dev

Site estático, sem dependências. Precisa só do Node 18 ou mais novo.

```bash
node build.mjs
```

Gera `dist/`: português em `/` e `/trilha/`, inglês em `/en/` e `/en/path/`, mais sitemap e robots.txt.

## O que mudar e onde

| O quê | Onde |
|---|---|
| Domínio, e-mail, LinkedIn, GitHub | `src/site.json` |
| Habilidades de cada trabalho (página da trilha) | `src/trilha.json` |
| Textos | `src/template.html`, no formato `[[português||inglês]]` |
| Título da abertura: palavras que se alternam | `WORDS` na função `headline`, em `src/main.js`; a maior palavra também vai em `data-max` no `src/template.html` |
| Seção PAiV: textos | `#steps` em `src/template.html` |
| Seção PAiV: quem entra, quebra e conserta em cada etapa | `STAGES` na função `signature`, em `src/main.js` |
| Seção "O que o agente pode saber": as três posições | textos com `data-v` em `#peri` e `#tell`, no `src/template.html` |
| Dados da demo de avaliação | função `evaluate`, em `src/main.js` |
| Player da seção de voz: falas, legenda e tempos | `CALLS` na função `call`, em `src/main.js` |
| Player da seção de voz: áudio | `src/assets/voz/<idioma>.mp3` é o que toca; `<idioma>.json` é o desenho do espectro |
| Para onde vai o botão "Agendar uma demo" | seção `#contato` em `src/template.html`; o e-mail sai de `src/site.json` |
| Olho em pixels da abertura e o convite | texto em `#peek`, no `src/template.html`; desenho na função `peek`, em `src/main.js` |
| Tradutor de Libras (VLibras, gov.br) | botões com `data-libras` no `src/template.html`; só aparece em português e só carrega quando a pessoa clica |
| Cores | topo de `src/style.css` |
| Foto do "Sobre mim" | `src/assets/foto.webp`, ampliada de um original de 400 px. Para trocar, salve por cima (ou use `foto.jpg`) com pelo menos 1400 px |

`node build.mjs --preview` gera `preview/`, uma página só com as quatro telas embutidas, para mostrar antes de publicar.

As imagens de compartilhamento são `src/assets/og-pt.png` e `og-en.png`. Se mudar a frase principal, refaça as duas.

Fonte: Host Grotesk, licença OFL (`src/fonts/OFL-host-grotesk.txt`).

## Trocar as vozes

As vozes foram geradas em [elevenlabs.io](https://elevenlabs.io) (Rafaella e Theo, modelo multilíngue v2), no plano gratuito, que não dá licença comercial e exige esse crédito em conteúdo publicado. Antes de pôr o site no ar, gere de novo em um plano pago ou use gravações suas.

1. Salve cada voz separada em `src/voz/<idioma>-agente.mp3` e `src/voz/<idioma>-cliente.mp3`, com a mesma duração.
2. Salve a mistura das duas em `src/assets/voz/<idioma>.mp3`.
3. Rode `node scripts/espectro.mjs` (precisa do ffmpeg) para refazer o desenho.
4. Acerte as falas e os tempos em `CALLS`, em `src/main.js`.

## Medir antes de mudar

Os scripts de `medicao/` precisam só do Playwright (`npm i -D playwright`). A versão de referência é o commit `757e065`; gere a pasta dela e compare com a nova.

| Comando | O que prova |
|---|---|
| `node medicao/tempo.mjs referencia dist` | Primeira pintura, nome desenhado, bloqueio e peso em um celular simulado |
| `node medicao/imagens.mjs referencia dist` | 16 capturas iguais pixel a pixel (4 páginas em 4 larguras) |
| `node medicao/vida.mjs` | A página pode ser montada várias vezes sem duplicar botão nem áudio |

Em 24 de dezembro de 2026, com o CSS dentro da página e o espectro calculado na geração, a primeira pintura foi de 1.644 para 936 ms.

