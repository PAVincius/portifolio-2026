// Servidor local para medir: comprime em brotli como a hospedagem faz e aceita pedidos parciais de áudio.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib';
const TIPO = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.woff2': 'font/woff2', '.png': 'image/png', '.webp': 'image/webp', '.mp3': 'audio/mpeg' };
const TEXTO = new Set(['.html', '.js', '.css', '.json']), guardado = new Map();
export function servir(pasta) {
  const raiz = path.resolve(pasta);
  const s = http.createServer((q, r) => {
    let f = path.join(raiz, decodeURIComponent(q.url.split('?')[0]));
    if (f.endsWith(path.sep)) f += 'index.html';
    if (!f.startsWith(raiz) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    const ext = path.extname(f), h = { 'content-type': TIPO[ext] || 'application/octet-stream', 'accept-ranges': 'bytes' };
    if (!guardado.has(f)) { const b = fs.readFileSync(f); guardado.set(f, TEXTO.has(ext) ? zlib.brotliCompressSync(b) : b); }
    const b = guardado.get(f), parte = /bytes=(\d+)-(\d*)/.exec(q.headers.range || '');
    if (TEXTO.has(ext)) h['content-encoding'] = 'br';
    if (parte) { const a = +parte[1], z = parte[2] ? +parte[2] : b.length - 1; r.writeHead(206, { ...h, 'content-range': `bytes ${a}-${z}/${b.length}`, 'content-length': z - a + 1 }); return r.end(b.subarray(a, z + 1)); }
    r.writeHead(200, { ...h, 'content-length': b.length }); r.end(b);
  });
  return new Promise(ok => s.listen(0, '127.0.0.1', () => ok({ url: `http://127.0.0.1:${s.address().port}`, fechar: () => s.close() })));
}
export const navegador = async () => { const { createRequire } = await import('node:module'); return createRequire(import.meta.url)('playwright').chromium.launch(); };
