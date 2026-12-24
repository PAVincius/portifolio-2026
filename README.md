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
| Ligação da seção de voz: áudio | `src/assets/voz/`: para cada idioma, `pt.mp3` (o que toca), `pt-agente.mp3` e `pt-cliente.mp3` (as vozes separadas, usadas só para desenhar o espectro) |
| Para onde vai o botão "Agendar uma demo" | seção `#contato` em `src/template.html`; o e-mail sai de `src/site.json` |
| Olho em pixels da abertura e o convite | texto em `#peek`, no `src/template.html`; desenho na função `peek`, em `src/main.js` |
| Tradutor de Libras (VLibras, gov.br) | botões com `data-libras` no `src/template.html`; só aparece em português e só carrega quando a pessoa clica |
| Cores | topo de `src/style.css` |
| Foto do "Sobre mim" | `src/assets/foto.webp`, ampliada de um original de 400 px. Para trocar, salve por cima (ou use `foto.jpg`) com pelo menos 1400 px |

`node build.mjs --preview` gera `preview/`, uma página só com as quatro telas embutidas, para mostrar antes de publicar.

As imagens de compartilhamento são `src/assets/og-pt.png` e `og-en.png`. Se mudar a frase principal, refaça as duas.

Fonte: Host Grotesk, licença OFL (`src/fonts/OFL-host-grotesk.txt`).

Vozes da ligação: geradas em [elevenlabs.io](https://elevenlabs.io) (Rafaella e Theo, modelo multilíngue v2). Elas saíram do plano gratuito, que não dá licença comercial e exige crédito a "elevenlabs.io" em conteúdo publicado (central de ajuda do ElevenLabs, consultada em dezembro de 2026). Antes de pôr o site no ar, gere de novo em um plano pago ou troque por gravações suas. Para trocar por gravações suas, mantenha os três arquivos por idioma com a mesma duração e acerte os tempos em `CALLS`.
