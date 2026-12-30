// Renders the 3D loop in scripts/motion-scene.html to a frame sequence,
// then encodes public/media/motion-loop.mp4 and writes motion-poster.jpg.
// Usage: node scripts/render-motion.mjs [--still]
import { createServer } from 'node:http';
import { createReadStream, existsSync, mkdirSync, rmSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';

const root = normalize(join(fileURLToPath(new URL('.', import.meta.url)), '..'));
const outDir = join(root, 'public', 'media');
const frameDir = join(root, '.motion-frames');
const fps = 24;
const stillOnly = process.argv.includes('--still');

const require = createRequire(import.meta.url);
let chromium;
for (const candidate of [
  'playwright-core',
  'C:/Users/Deepanshu/mistri-now-rewari-v2/node_modules/playwright-core',
  'playwright',
]) {
  try {
    ({ chromium } = require(candidate));
    break;
  } catch {
    // try next candidate
  }
}
if (!chromium) throw new Error('playwright-core is required to render the motion loop.');

const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json',
  '.css': 'text/css',
};

const server = createServer((req, res) => {
  const urlPath = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  const filePath = normalize(join(root, urlPath));
  if (!filePath.startsWith(root) || !existsSync(filePath)) {
    res.writeHead(404).end('not found');
    return;
  }
  res.writeHead(200, { 'Content-Type': types[extname(filePath)] || 'application/octet-stream' });
  createReadStream(filePath).pipe(res);
});

await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const { port } = server.address();
const edgePath = process.env.EDGE_PATH || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const browser = await chromium.launch({
  ...(existsSync(edgePath) ? { executablePath: edgePath } : {}),
  headless: true,
  args: ['--use-angle=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'],
});
const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
page.on('console', (message) => {
  if (message.type() === 'error') console.log('[browser]', message.text());
});
await page.goto(`http://127.0.0.1:${port}/scripts/motion-scene.html`, { waitUntil: 'load' });
await page.waitForFunction(() => window.__motionReady === true, null, { timeout: 60000 });

mkdirSync(outDir, { recursive: true });

if (stillOnly) {
  await page.evaluate(() => window.renderAt(1.4));
  await page.waitForTimeout(200);
  await page.screenshot({ path: join(outDir, 'motion-poster.jpg'), type: 'jpeg', quality: 88 });
  console.log('wrote public/media/motion-poster.jpg');
} else {
  rmSync(frameDir, { recursive: true, force: true });
  mkdirSync(frameDir, { recursive: true });
  const duration = await page.evaluate(() => window.MOTION_DURATION);
  const total = Math.round(duration * fps);
  for (let i = 0; i < total; i += 1) {
    await page.evaluate((time) => window.renderAt(time), i / fps);
    await page.screenshot({
      path: join(frameDir, `frame-${String(i).padStart(3, '0')}.jpg`),
      type: 'jpeg',
      quality: 90,
    });
    if (i % 24 === 0) console.log(`frame ${i + 1}/${total}`);
  }
  await page.evaluate(() => window.renderAt(1.4));
  await page.screenshot({ path: join(outDir, 'motion-poster.jpg'), type: 'jpeg', quality: 88 });

  const mp4 = spawnSync(
    'ffmpeg',
    [
      '-y', '-framerate', String(fps), '-i', join(frameDir, 'frame-%03d.jpg'),
      '-c:v', 'libx264', '-preset', 'slow', '-crf', '25', '-pix_fmt', 'yuv420p',
      '-movflags', '+faststart', '-an', join(outDir, 'motion-loop.mp4'),
    ],
    { stdio: 'inherit' }
  );
  if (mp4.status !== 0) throw new Error('ffmpeg mp4 encode failed');
  rmSync(frameDir, { recursive: true, force: true });
}

await browser.close();
server.close();
