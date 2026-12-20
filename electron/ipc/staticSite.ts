import { dialog, ipcMain, net, protocol } from 'electron';
import { promises as fs } from 'node:fs';
import * as path from 'node:path';
import { randomUUID } from 'node:crypto';
import { pathToFileURL } from 'node:url';

const editable = /\.(?:html?|css)$/i;

export function registerStaticSites() {
  let site: { id: string; root: string; files: Set<string> } | undefined;

  // Only serve regular files enumerated inside the folder the user picked.
  async function resolveFile(id: string, name: string) {
    if (!site || site.id !== id || !site.files.has(name)) throw new Error('File is outside the open site.');
    const file = path.join(site.root, name);
    if (await fs.realpath(file) !== file || !(await fs.stat(file)).isFile()) throw new Error('File has moved.');
    return file;
  }

  ipcMain.handle('static-open', async event => {
    if (event.senderFrame !== event.sender.mainFrame) throw new Error('Unavailable in preview.');
    const result = await dialog.showOpenDialog({ title: 'Open static site folder', properties: ['openDirectory'] });
    if (result.canceled) return null;
    const root = await fs.realpath(result.filePaths[0]);
    const files = new Set<string>();
    async function walk(dir: string) {
      for (const entry of await fs.readdir(path.join(root, dir), { withFileTypes: true })) {
        if (entry.name.startsWith('.') || entry.name === 'node_modules') continue;
        const name = dir ? `${dir}/${entry.name}` : entry.name;
        if (entry.isDirectory()) await walk(name);
        else if (entry.isFile()) files.add(name);
      }
    }
    await walk('');
    const sources = [...files].filter(name => editable.test(name)).sort();
    const index = sources.find(name => /^index\.html?$/i.test(name)) ?? sources.find(name => /\.html?$/i.test(name));
    if (!index) throw new Error('Choose a folder containing an HTML page.');
    const id = randomUUID();
    site = { id, root, files };
    return { id, name: path.basename(root), sources, index };
  });

  ipcMain.handle('static-read', async (event, id: string, name: string) => {
    if (event.senderFrame !== event.sender.mainFrame || !editable.test(name)) throw new Error('Not an editable file.');
    return fs.readFile(await resolveFile(id, name), 'utf8');
  });

  ipcMain.handle('static-save', async (event, id: string, name: string, original: string, text: string) => {
    if (event.senderFrame !== event.sender.mainFrame || !editable.test(name)) throw new Error('Not an editable file.');
    const file = await resolveFile(id, name);
    const temporary = `${file}.${randomUUID()}.tmp`;
    try {
      await fs.writeFile(temporary, text, { flag: 'wx', mode: (await fs.stat(file)).mode });
      if (await fs.readFile(file, 'utf8') !== original) throw new Error('File changed on disk. Reopen it before saving.');
      await fs.rename(temporary, file);
    } finally {
      await fs.rm(temporary, { force: true });
    }
  });

  protocol.handle('static-site', async request => {
    try {
      const url = new URL(request.url);
      let name = decodeURIComponent(url.pathname.slice(1));
      if (!name || name.endsWith('/')) name += 'index.html';
      const file = await resolveFile(url.hostname, name);
      const response = await net.fetch(pathToFileURL(file).href);
      const headers = new Headers(response.headers);
      headers.set('Cache-Control', 'no-store');
      headers.set('Content-Security-Policy', "sandbox; default-src 'none'; style-src 'self' 'unsafe-inline' https:; img-src 'self' data: https:; font-src 'self' data: https:; media-src 'self' https:; base-uri 'self'; form-action 'none'");
      headers.set('Access-Control-Allow-Origin', '*');
      return new Response(response.body, { headers, status: response.status });
    } catch {
      return new Response('File unavailable', { status: 404 });
    }
  });
}
