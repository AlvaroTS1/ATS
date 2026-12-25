// Grava os mundos do EverYone para o site: public/everyone/<mundo>.webp (capa) e .mp4 (vídeo curto que emenda).
// São imagens do próprio aplicativo, desenhadas pelo código dele; nada é ilustração.
// Uso: EVERYONE_DIR=D:/everyone CHROME_PATH=... FFMPEG_PATH=... node scripts/everyone/mundos.mjs [--so ocean,city]
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import path from 'node:path';

const app = path.resolve(process.env.EVERYONE_DIR ?? 'D:/everyone');
const need = createRequire(path.join(app, 'package.json'));
const { build } = need('esbuild');
const { chromium } = need('playwright');
const sharp = need('sharp');

/** Para onde olhar: giro, altura e abertura, em graus. */
const VIEWS = {
  interstellar: [12, 6, 62],
  ocean: [-34, 8, 62],
  forest: [-4, 6, 60],
  city: [-19, 12, 72],
  savanna: [-6, 5, 58],
  dimension: [0, 0, 58],
  planet: [0, -14, 64],
};
const at = process.argv.indexOf('--so');
const ids = Object.keys(VIEWS).filter((id) => at < 0 || process.argv[at + 1].split(',').includes(id));
const FPS = 24, LOOP = 4, FADE = 0.75, RATE = { planet: '450k', dimension: '650k', interstellar: '750k' };
const here = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1'));
const out = path.resolve(here, '../../public/everyone');
const tmp = path.join(tmpdir(), `mundos-${process.pid}`);
mkdirSync(out, { recursive: true });
mkdirSync(tmp, { recursive: true });

await build({
  entryPoints: [path.join(here, 'pagina.mjs')], bundle: true, splitting: true, format: 'esm', outdir: tmp, logLevel: 'error',
  alias: { everyone: path.join(app, 'src'), '@': path.join(app, 'src') }, nodePaths: [path.join(app, 'node_modules')],
  plugins: [{ name: 'three-do-app', setup: (b) => b.onResolve({ filter: /^three($|\/)/ }, (a) => (a.pluginData ? undefined : b.resolve(a.path, { resolveDir: app, kind: a.kind, pluginData: true }))) }],
});
const server = createServer((q, r) => {
  if (q.url === '/') {
    r.setHeader('content-type', 'text/html');
    return r.end('<meta name=viewport content="width=device-width"><style>body{margin:0;background:#000}canvas{width:100vw;height:100vh;display:block}</style><canvas></canvas><script type=module src=/pagina.js></script>');
  }
  try { r.setHeader('content-type', 'text/javascript'); r.end(readFileSync(tmp + q.url)); } catch { r.statusCode = 404; r.end(); }
}).listen(0);
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH, args: ['--ignore-gpu-blocklist', '--force_high_performance_gpu'] });
try {
  const page = await (await browser.newContext({ viewport: { width: 540, height: 720 }, deviceScaleFactor: 2 })).newPage();
  page.on('pageerror', (e) => { console.error('erro na página:', e.message); process.exitCode = 1; });
  await page.goto(`http://localhost:${server.address().port}/`);
  await page.waitForFunction(() => window.enter);
  for (const id of ids) {
    if (!(await page.evaluate(([i, v]) => window.enter(i, ...v), [id, VIEWS[id]]))) throw new Error(`o mundo ${id} não abriu`);
    const total = Math.round((LOOP + FADE) * FPS), start = LOOP * FPS;
    for (let k = 0; k < total; k++) {
      const url = await page.evaluate(([s, l]) => window.shot(s, l), [k / FPS, LOOP]);
      const jpg = Buffer.from(url.slice(url.indexOf(',') + 1), 'base64');
      // O fim (depois do ciclo) vira o começo, em fusão com os primeiros quadros: sem salto ao repetir.
      writeFileSync(path.join(tmp, k >= start ? `a${String(k - start).padStart(3, '0')}.jpg` : `b${String(k).padStart(3, '0')}.jpg`), jpg);
      if (k === start) await sharp(jpg).resize(540, 720).webp({ quality: 78, effort: 6 }).toFile(path.join(out, `${id}.webp`));
    }
    const pad = Math.round(FADE * FPS);
    execFileSync(process.env.FFMPEG_PATH ?? 'ffmpeg', ['-y', '-loglevel', 'error', '-framerate', `${FPS}`, '-i', path.join(tmp, 'a%03d.jpg'), '-framerate', `${FPS}`, '-i', path.join(tmp, 'b%03d.jpg'),
      '-filter_complex', `[0:v]scale=480:640,format=yuv420p[a];[1:v]scale=480:640,format=yuv420p[b];[b][a]overlay=enable='lt(n,${pad})':eof_action=pass:format=yuv420[x];[1:v]scale=480:640,format=yuv420p[c];[x][c]blend=all_expr='if(lt(N,${pad}),A*(1-N/${pad})+B*N/${pad},B)'`,
      '-an', '-c:v', process.env.FFMPEG_H264 ?? 'libx264', '-b:v', RATE[id] ?? '900k', '-g', '48', '-movflags', '+faststart', path.join(out, `${id}.mp4`)]);
    console.log(id.padEnd(13), `${Math.round(statSync(path.join(out, `${id}.webp`)).size / 1024)} KB`, `${Math.round(statSync(path.join(out, `${id}.mp4`)).size / 1024)} KB`);
  }
} finally {
  await browser.close();
  server.close();
  rmSync(tmp, { recursive: true, force: true });
}
