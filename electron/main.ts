import { app, BrowserWindow, dialog, ipcMain, protocol, net, session, shell } from 'electron';
import { youtubeRequestHeaders } from './youtube';
import * as path from 'path';
import * as fs from 'fs';
import { pathToFileURL } from 'url';
import { exportSite, openExportedSite } from './ipc/export';
import { saveProject, openProject, openProjectPath, getRecentProjects, clearRecentProjects } from './ipc/project';
import { generateAiSite } from './ipc/ai';
import { registerStaticSites } from './ipc/staticSite';
import { registerAssetManager } from './ipc/assets';

const isDev = !!process.env.VITE_DEV_SERVER_URL;

function getAssetsDir(): string {
  const dir = path.join(app.getPath('userData'), 'assets');
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

function sanitizeName(name: string): string {
  const ext = path.extname(name).toLowerCase();
  const base = path
    .basename(name, ext)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40) || 'asset';
  return `${base}${ext}`;
}

function uniqueName(dir: string, filename: string): string {
  const ext = path.extname(filename);
  const base = path.basename(filename, ext);
  let candidate = filename;
  let i = 1;
  while (fs.existsSync(path.join(dir, candidate))) {
    candidate = `${base}-${i}${ext}`;
    i += 1;
  }
  return candidate;
}

async function createWindow(): Promise<void> {
  const win = new BrowserWindow({
    width: 1180,
    height: 760,
    minWidth: 900,
    minHeight: 620,
    title: 'SiteCraft',
    backgroundColor: '#f4f6fb',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });

  win.setMenuBarVisibility(false);
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//i.test(url)) {
      void shell.openExternal(url);
      return { action: 'deny' };
    }
    return { action: 'allow' };
  });

  if (isDev && process.env.VITE_DEV_SERVER_URL) {
    await win.loadURL(process.env.VITE_DEV_SERVER_URL);
  } else {
    await win.loadFile(path.join(__dirname, '../dist-renderer/index.html'));
  }
}

protocol.registerSchemesAsPrivileged([
  { scheme: 'static-site', privileges: { standard: true, secure: true, corsEnabled: true } },
  {
    scheme: 'asset',
    privileges: {
      standard: true,
      secure: true,
      supportFetchAPI: true,
      stream: true,
    },
  },
]);

app.whenReady().then(() => {
  registerStaticSites();
  session.defaultSession.webRequest.onBeforeSendHeaders(
    { urls: ['https://www.youtube.com/embed/*', 'https://www.youtube-nocookie.com/embed/*'] },
    (details, callback) => callback({ requestHeaders: youtubeRequestHeaders(details.url, details.requestHeaders) }),
  );
  const assetsDir = getAssetsDir();
  registerAssetManager(assetsDir);

  protocol.handle('asset', (request) => {
    const url = new URL(request.url);
    // asset://filename.png stores the filename in the URL host, while
    // asset:///filename.png stores it in the pathname. Support both forms.
    const name = decodeURIComponent(`${url.hostname}${url.pathname}`).replace(/^\/+/, '');
    const safe = path.basename(name);
    let filePath = path.join(assetsDir, safe);
    // URL hosts are lower-cased by the URL parser; recover the original
    // filename when an older project contains uppercase characters.
    if (!fs.existsSync(filePath)) {
      const actual = fs.readdirSync(assetsDir).find((entry) => entry.toLowerCase() === safe.toLowerCase());
      if (actual) filePath = path.join(assetsDir, actual);
    }
    return net.fetch(pathToFileURL(filePath).toString());
  });

  ipcMain.handle('pick-asset', async (_event, kind: 'image' | 'video' | 'audio' | 'file') => {
    const filters =
      kind === 'file' ? [{ name: 'All files', extensions: ['*'] }] : kind === 'image'
        ? [{ name: 'Images', extensions: ['png', 'jpg', 'jpeg', 'jfif', 'gif', 'webp', 'avif', 'svg', 'bmp', 'ico', 'tif', 'tiff'] }]
        : kind === 'audio'
          ? [{ name: 'Audio', extensions: ['mp3', 'wav', 'ogg', 'm4a', 'aac', 'webm'] }]
          : [{ name: 'Videos', extensions: ['mp4', 'webm', 'ogg', 'mov'] }];

    const result = await dialog.showOpenDialog({
      properties: ['openFile'],
      filters,
    });
    if (result.canceled || result.filePaths.length === 0) return null;

    const source = result.filePaths[0];
    const safe = uniqueName(assetsDir, sanitizeName(path.basename(source)));
    const dest = path.join(assetsDir, safe);
    fs.copyFileSync(source, dest);

    return {
      src: `asset://${safe}`,
      fileName: safe,
      originalPath: source,
    };
  });

  ipcMain.handle(
    'export-site',
    async (
      _event,
      payload: {
        format: 'zip' | 'folder';
        html?: string;
        css: string;
        assets: { fileName: string }[];
        pages?: { fileName: string; html: string }[];
      },
    ) => {
      return exportSite(payload, getAssetsDir());
    },
  );

  ipcMain.handle('ai-generate', async (_event, payload) => {
    return generateAiSite(payload);
  });

  ipcMain.handle('confirm-new', async () => {
    const result = await dialog.showMessageBox({
      type: 'question',
      buttons: ['Cancel', 'Clear project'],
      defaultId: 0,
      cancelId: 0,
      title: 'Start over',
      message: 'Clear the project and start from scratch?',
      detail: 'This will remove all pages and blocks from the project.',
    });
    return result.response === 1;
  });

  ipcMain.handle('save-project', async (_event, payload) => saveProject(payload, getAssetsDir()));
  ipcMain.handle('open-exported-site', async (event, location: string) => {
    if (event.senderFrame !== event.sender.mainFrame) throw new Error('Unavailable in preview.');
    await openExportedSite(location);
  });
  ipcMain.handle('open-project', async () => openProject(getAssetsDir()));
  ipcMain.handle('open-project-path', async (_event, filePath: string) => openProjectPath(filePath, getAssetsDir()));
  ipcMain.handle('get-recent-projects', async () => getRecentProjects());
  ipcMain.handle('clear-recent-projects', async () => { clearRecentProjects(); return { ok: true }; });

  createWindow().catch((err) => {
    console.error('Failed to create window:', err);
    app.quit();
  });

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow().catch(console.error);
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
