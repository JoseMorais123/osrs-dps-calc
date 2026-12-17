// Builds the Windows app: node desktop/build.js
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');
const run = (cmd, cwd = root) => execSync(cmd, { cwd, stdio: 'inherit' });
const yarn = 'node .yarn/releases/' + fs.readdirSync(path.join(root, '.yarn/releases'))[0];
run(`${yarn} install`);
run(`${yarn} build`);
const out = path.join(__dirname, 'out');
fs.rmSync(out, { recursive: true, force: true });
fs.cpSync(path.join(root, 'out'), out, { recursive: true });
fs.cpSync(path.join(root, 'cdn'), path.join(out, 'cdn'), { recursive: true });
fs.copyFileSync(path.join(root, 'LICENSE'), path.join(__dirname, 'LICENSE'));
run('npm ci', __dirname);
run('npx electron-builder --win zip --x64', __dirname);
console.log('Done. Run desktop/dist/win-unpacked/OSRS DPS Calculator.exe');
