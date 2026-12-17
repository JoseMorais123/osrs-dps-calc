// Runs the app from source with live reload: node desktop/dev.js
const { spawn, execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const http = require('http');
const root = path.resolve(__dirname, '..');
const url = 'http://localhost:3000/osrs-dps';
const next = path.join(root, 'node_modules/next/dist/bin/next');
const server = spawn(process.execPath, [next, 'dev', '-p', '3000'], { cwd: root, stdio: 'inherit' });
server.on('exit', (code) => process.exit(code ?? 0));
if (!fs.existsSync(path.join(__dirname, 'node_modules/electron'))) execSync('npm ci', { cwd: __dirname, stdio: 'inherit' });
const wait = () => http.get(url, (res) => {
  res.resume();
  const electron = require(path.join(__dirname, 'node_modules/electron'));
  const win = spawn(electron, [__dirname, ...process.argv.slice(2)], { stdio: 'inherit', env: { ...process.env, DEV_URL: url } });
  win.on('exit', () => { server.kill(); process.exit(); });
}).on('error', () => setTimeout(wait, 500));
wait();
