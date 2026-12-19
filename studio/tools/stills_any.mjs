// Render stills of any composition: node tools/stills_any.mjs <id> <outdir> <f1,f2,...> [scale]  (run from studio/)
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
const [id, out, frames, scale='0.5'] = process.argv.slice(2);
const serveUrl = await bundle({entryPoint: 'src/index.ts', publicDir: process.env.PUBLIC_DIR || 'out/.slimpub'});
const be='/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
try {
  const composition = await selectComposition({serveUrl, id, browserExecutable: be});
  for (const f of frames.split(',').map(Number)) {
    await renderStill({composition, serveUrl, frame: f, output: out + '/f' + String(f).padStart(6,'0') + '.jpg', imageFormat: 'jpeg', jpegQuality: 82, scale: Number(scale), browserExecutable: be});
  }
  console.log('ok');
} finally {
  // clean up even on failure: a bundle copies the public dir (out/.slimpub by default, the full public/ is ~2.7 GB)
  await import('node:fs').then((fs) => fs.rmSync(serveUrl, {recursive: true, force: true}));
}
