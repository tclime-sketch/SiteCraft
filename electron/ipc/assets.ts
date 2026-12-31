import { dialog, ipcMain } from 'electron';
import * as fs from 'node:fs';
import * as path from 'node:path';

export function registerAssetManager(root: string) {
  const metadata = path.join(root, '.hidden-assets.json');
  const hidden = () => {
    try { return new Set<string>(JSON.parse(fs.readFileSync(metadata, 'utf8'))); } catch { return new Set<string>(); }
  };
  const file = (name: string) => {
    if (!name || name.startsWith('.') || path.basename(name) !== name || /[/\\]/.test(name)) throw new Error('Invalid asset name.');
    const result = path.join(root, name);
    if (!fs.lstatSync(result).isFile() || fs.realpathSync(result) !== result) throw new Error('Asset not found.');
    return result;
  };
  ipcMain.handle('assets-list', event => {
    if (event.senderFrame !== event.sender.mainFrame) throw new Error('Unavailable in preview.');
    const removed = hidden();
    return fs.readdirSync(root).filter(name => !name.startsWith('.') && !removed.has(name) && fs.lstatSync(path.join(root, name)).isFile())
      .map(name => ({ fileName: name, size: fs.statSync(file(name)).size }));
  });
  ipcMain.handle('assets-change', async (event, action: string, name: string, label?: string) => {
    if (event.senderFrame !== event.sender.mainFrame) throw new Error('Unavailable in preview.');
    const source = file(name), removed = hidden();
    if (action === 'delete') {
      // Retain bytes for undo, other open projects and crash recovery.
      removed.add(name);
      fs.writeFileSync(metadata, JSON.stringify([...removed]));
      return null;
    }
    if (action !== 'rename' && action !== 'replace') throw new Error('Unknown asset action.');
    let input = source;
    let filename = `${String(label || '').replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 60)}${path.extname(name)}`;
    if (action === 'replace') {
      const result = await dialog.showOpenDialog({ title: 'Choose replacement asset', properties: ['openFile'] });
      if (result.canceled) return null;
      input = result.filePaths[0];
      filename = path.basename(input).replace(/[^a-zA-Z0-9_.-]/g, '-');
    } else if (!label?.trim()) throw new Error('Enter a filename.');
    let target = filename, i = 1;
    while (fs.existsSync(path.join(root, target))) target = `${path.parse(filename).name}-${i++}${path.extname(filename)}`;
    fs.copyFileSync(input, path.join(root, target));
    return { fileName: target };
  });
}
