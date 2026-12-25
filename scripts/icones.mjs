// Gera os ícones de public/ a partir de src/icone.svg. O Google não aceita SVG nem ícone embutido na página.
// uso: node scripts/icones.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';
const raiz = new URL('..', import.meta.url).pathname, svg = readFileSync(raiz + 'src/icone.svg');
const png = lado => sharp(svg, { density: 300 }).resize(lado, lado).png({ palette: true, compressionLevel: 9 }).toBuffer();
writeFileSync(raiz + 'public/favicon.png', await png(192));
writeFileSync(raiz + 'public/apple-touch-icon.png', await png(180));
// .ico: cabeçalho, uma entrada de 16 bytes por tamanho e os PNGs em seguida
const lados = [32, 48], figs = await Promise.all(lados.map(png)), cab = Buffer.alloc(6 + 16 * lados.length);
cab.writeUInt16LE(1, 2); cab.writeUInt16LE(lados.length, 4);
let pos = cab.length;
lados.forEach((l, i) => { const o = 6 + 16 * i; cab[o] = l; cab[o + 1] = l; cab.writeUInt16LE(1, o + 4); cab.writeUInt16LE(32, o + 6); cab.writeUInt32LE(figs[i].length, o + 8); cab.writeUInt32LE(pos, o + 12); pos += figs[i].length; });
writeFileSync(raiz + 'public/favicon.ico', Buffer.concat([cab, ...figs]));
console.log('ok: favicon.png, apple-touch-icon.png, favicon.ico');
