// Gives the preview the light of the finished film. While playing, the preview averages only 6 pictures a frame instead of 56, so some
// shots look a little darker, lighter or bluer than they will be. This measures the difference in every shot and writes it to
// film/quick.js, which the preview uses. Finished pictures are not changed by it.
//   node tools/quick.mjs <film>            measure and write film/quick.js (run it when the shots are lit the way you want them)
//   node tools/quick.mjs <film> --check    only say how far off the preview still is
import fs from 'node:fs'; import path from 'node:path'; import { args, filmDir, openFilm, say } from './lib.mjs';
const { pos, opt } = args(), dir = filmDir(pos[0]), film = await openFilm(dir, { quality: 'live', samples: 6, captions: false });
const rows = await film.page.evaluate(check => {
  const eng = window.__engine, target = eng.tier('live').acc, px = new Float32Array(target.width * target.height * 4), used = window.__quick || {}, out = [];
  // the mean brightness of red, green and blue, the way a screen shows it
  const mean = (t, n) => { eng.accumulate(window.__frame(t), 'live', 0, n, n); eng.r.readRenderTargetPixels(target, 0, 0, target.width, target.height, px); const m = [0, 0, 0]; for (let i = 0; i < px.length; i += 8) for (let c = 0; c < 3; c++) m[c] += Math.pow(Math.min(1.2, px[i + c] / n), 0.45); return m; };
  for (const s of window.__ctx.T.shots) { if (s.ending) continue; const f = [0, 0, 0], each = [];
    for (const u of [0.15, 0.5, 0.85]) { const t = s.t0 + (s.t1 - s.t0) * u, a = mean(t, 6), z = mean(t, 48), k = [0, 1, 2].map(c => Math.pow(z[c] / a[c], 2.2) / (check ? (used[s.name] || [1, 1, 1])[c] : 1)); each.push((k[0] + k[1] + k[2]) / 3); k.forEach((x, c) => f[c] += x / 3); }
    out.push({ name: s.name, f, each }); }
  return out;
}, !!opt.check);
await film.close(); const w = Math.max(...rows.map(r => r.name.length)) + 2;
say(opt.check ? 'left over, with film/quick.js in use (1.000 = the same as the finished picture):' : 'finished picture / preview, per shot (red green blue; then at 15, 50 and 85 % of the shot):');
for (const r of rows) say('  ' + r.name.padEnd(w) + r.f.map(x => x.toFixed(3)).join(' ') + '    ' + r.each.map(x => x.toFixed(2)).join(' '));
if (!opt.check) {
  const key = n => /^[A-Za-z_$][\w$]*$/.test(n) ? n : JSON.stringify(n);
  fs.writeFileSync(path.join(dir, 'film', 'quick.js'), `// How much lighter or darker the finished picture is than the fast preview, per shot (red, green, blue). Written by\n//   node tools/quick.mjs <film folder>\n// The preview is corrected by it, so what you watch has the light of the finished film. Empty = no correction.\nexport const quick = {\n${rows.map(r => `  ${key(r.name)}: [${r.f.map(x => x.toFixed(3)).join(', ')}],`).join('\n')}\n};\n`);
  say('wrote ' + path.join(dir, 'film', 'quick.js'));
}
process.exit(0);
