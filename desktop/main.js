const { app, BrowserWindow, protocol, net, shell, session, Menu } = require('electron');
const path = require('path');
const { pathToFileURL } = require('url');
// Set by dev.js: load the live development server instead of the built files.
const devUrl = process.env.DEV_URL;
const root = path.join(__dirname, 'out');
const cdn = path.join(__dirname, '..', 'cdn');
protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } }]);
if (!app.requestSingleInstanceLock()) app.quit();
app.whenReady().then(() => {
  protocol.handle('app', (req) => {
    let p = decodeURIComponent(new URL(req.url).pathname).replace(/^\/osrs-dps/, '');
    if (p === '' || p === '/') p = '/index.html';
    const file = path.join(root, p);
    if (!file.startsWith(root + path.sep)) return new Response('Not found', { status: 404 });
    return net.fetch(pathToFileURL(file).toString());
  });
  if (devUrl) {
    // The dev server doesn't serve the images and data, so read them from the cdn folder.
    protocol.handle('http', (req) => {
      const { hostname, pathname } = new URL(req.url);
      const prefix = '/osrs-dps/cdn/';
      if (hostname === 'localhost' && pathname.startsWith(prefix)) {
        const file = path.join(cdn, decodeURIComponent(pathname.slice(prefix.length)));
        if (file.startsWith(cdn + path.sep)) return net.fetch(pathToFileURL(file).toString());
      }
      return net.fetch(req, { bypassCustomProtocolHandlers: true });
    });
  }
  // Let the bundled page read the wiki's share-link and lookup endpoints.
  session.defaultSession.webRequest.onHeadersReceived(
    { urls: ['https://tools.runescape.wiki/*', 'https://oldschool.runescape.wiki/*'] },
    (d, cb) => {
      const h = Object.fromEntries(Object.entries(d.responseHeaders).filter(([k]) => k.toLowerCase() !== 'access-control-allow-origin'));
      h['Access-Control-Allow-Origin'] = ['*'];
      cb({ responseHeaders: h });
    });
  Menu.setApplicationMenu(Menu.buildFromTemplate([{ role: 'editMenu' }, { role: 'viewMenu' }]));
  const win = new BrowserWindow({ width: 1440, height: 960, autoHideMenuBar: true, title: 'OSRS DPS Calculator (unofficial)' });
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https?:/.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  const scrollbarCss = `
    ::-webkit-scrollbar { width: 10px; height: 10px; }
    ::-webkit-scrollbar-track, ::-webkit-scrollbar-corner { background: #080707; }
    ::-webkit-scrollbar-thumb { background: #5a1c12; border: 2px solid #080707; border-radius: 8px; }
    ::-webkit-scrollbar-thumb:hover { background: #ff6a1f; }`;
  win.webContents.on('did-finish-load', () => win.webContents.insertCSS(scrollbarCss));
  win.loadURL(devUrl || 'app://calc/osrs-dps/');
  app.on('second-instance', () => { if (win.isMinimized()) win.restore(); win.focus(); });
});
app.on('window-all-closed', () => app.quit());
