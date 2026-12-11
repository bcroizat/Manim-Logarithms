// Renders one scene to MP4 (1920x1080, 30 fps), like render.py / render_out.py, with Node Playwright.
// usage: node render.js scene.html scene_ext.mp4 30   |   node render.js calculs.html scene_calculs.mp4 18
const {chromium} = require('playwright');
const {spawn} = require('child_process');
const path = require('path'), fs = require('fs');
(async () => {
  const [html, out, dur] = process.argv.slice(2);
  const D = __dirname, FPS = 30, N = Math.round(FPS * Number(dur));
  const tmp = path.join(D, out.replace(/\.mp4$/, '.tmp.mp4'));
  const ff = spawn('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', String(FPS), tmp], {stdio: ['pipe', 'inherit', 'inherit']});
  const b = await chromium.launch(); const pg = await b.newPage({viewport: {width: 1920, height: 1080}});
  await pg.goto('file://' + path.join(D, html)); await pg.waitForTimeout(500);
  for (let i = 0; i < N; i++) {
    await pg.evaluate(`render(${i / FPS})`);
    const buf = await pg.screenshot({type: 'jpeg', quality: 92});
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
  }
  await b.close(); ff.stdin.end();
  ff.on('close', code => { if (code === 0) fs.renameSync(tmp, path.join(D, out)); console.log(out, 'exit', code); });
})();
