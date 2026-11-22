// Batch stills (one bundle, many frames): node tools/stills.mjs <compId> <outDir> <frame> [frame...]
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'path';

const [comp, out, ...frames] = process.argv.slice(2);
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const browserExecutable = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const composition = await selectComposition({serveUrl, id: comp, browserExecutable, chromiumOptions: {gl: process.env.GL || 'swangle'}});
for (const f of frames) {
  await renderStill({composition, serveUrl, frame: Number(f), output: `${out}/f${String(f).padStart(6, '0')}.png`, browserExecutable, scale: Number(process.env.SCALE || 1), chromiumOptions: {gl: process.env.GL || 'swangle'}, timeoutInMilliseconds: 120000});
}
console.log('rendered', frames.length);
