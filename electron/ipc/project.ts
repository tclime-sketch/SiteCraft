import { app, dialog } from 'electron';
import * as fs from 'fs';
import * as path from 'path';
import JSZip from 'jszip';
import { validateProject, remapAsset } from '../projectManifest';

type SavePayload = {
  project: any;
  assets: { fileName: string }[];
};

export type ProjectResult = {
  ok: boolean;
  canceled?: boolean;
  path?: string;
  error?: string;
  project?: any;
};

type RecentProject = {
  path: string;
  name: string;
  openedAt: string;
};

function recentsFile(): string {
  return path.join(app.getPath('userData'), 'recent-projects.json');
}

function readRecents(): RecentProject[] {
  try {
    const file = recentsFile();
    if (!fs.existsSync(file)) return [];
    const data = JSON.parse(fs.readFileSync(file, 'utf-8'));
    if (!Array.isArray(data)) return [];
    return data.filter((x) => x && typeof x.path === 'string');
  } catch {
    return [];
  }
}

function writeRecents(items: RecentProject[]) {
  fs.writeFileSync(recentsFile(), JSON.stringify(items.slice(0, 10), null, 2), 'utf-8');
}

export function addRecentProject(filePath: string) {
  const name = path.basename(filePath);
  const next: RecentProject[] = [
    { path: filePath, name, openedAt: new Date().toISOString() },
    ...readRecents().filter((r) => r.path !== filePath),
  ].slice(0, 10);
  writeRecents(next);
}

export function getRecentProjects(): RecentProject[] {
  return readRecents().filter((r) => fs.existsSync(r.path)).slice(0, 10);
}

export function clearRecentProjects() {
  writeRecents([]);
}

function ensureDir(dir: string) {
  fs.mkdirSync(dir, { recursive: true });
}

async function readProjectFile(filePath: string, assetsDir: string): Promise<any> {
  if (fs.statSync(filePath).size > 512 * 1024 * 1024) throw new Error('Project exceeds the 512 MB import limit.');
  const incomingNames = new Set<string>();
  function importAsset(project: any, name: string, data: Buffer) {
    const safe = path.basename(name);
    if (!safe || safe === '.' || safe === '..') throw new Error('Invalid asset filename.');
    let dest = safe, i = 1;
    while ((dest !== safe && incomingNames.has(dest)) || (fs.existsSync(path.join(assetsDir, dest)) && !fs.readFileSync(path.join(assetsDir, dest)).equals(data))) dest = `${path.parse(safe).name}-${i++}${path.extname(safe)}`;
    fs.writeFileSync(path.join(assetsDir, dest), data);
    return remapAsset(project, safe, dest);
  }
  const ext = path.extname(filePath).toLowerCase();
  if (ext === '.json') {
    const raw = fs.readFileSync(filePath, 'utf-8');
    let project = validateProject(JSON.parse(raw));
    const siblingAssets = path.join(path.dirname(filePath), 'assets');
    ensureDir(assetsDir);
    if (fs.existsSync(siblingAssets)) {
      const names = fs.readdirSync(siblingAssets);
      names.forEach(name => incomingNames.add(name));
      for (const name of names) {
        const source = path.join(siblingAssets, name);
        if (fs.lstatSync(source).isFile()) project = importAsset(project, name, fs.readFileSync(source));
      }
    }
    return project;
  }

  const data = fs.readFileSync(filePath);
  const zip = await JSZip.loadAsync(data);
  const projectFile = zip.file('project.json');
  if (!projectFile) throw new Error('This file is not a valid SiteCraft project (missing project.json).');

  let project = validateProject(JSON.parse(await projectFile.async('string')));
  ensureDir(assetsDir);

  const assetFiles = Object.keys(zip.files).filter((name) => name.startsWith('assets/') && !zip.files[name].dir);
  assetFiles.forEach(name => incomingNames.add(path.basename(name)));
  for (const name of assetFiles) {
    const safe = path.basename(name);
    if (!safe) continue;
    const buf = await zip.files[name].async('nodebuffer');
    project = importAsset(project, safe, buf);
  }

  return project;
}

export async function saveProject(payload: SavePayload, assetsDir: string): Promise<ProjectResult> {
  try {
    validateProject(payload.project);
    const result = await dialog.showSaveDialog({
      title: 'Save project',
      defaultPath: 'my-site.sitecraft.zip',
      filters: [{ name: 'SiteCraft Project', extensions: ['zip'] }],
    });
    if (result.canceled || !result.filePath) return { ok: false, canceled: true };

    const zip = new JSZip();
    zip.file('project.json', JSON.stringify(payload.project, null, 2));
    const folder = zip.folder('assets');
    if (!folder) throw new Error('Could not create assets folder');

    for (const asset of payload.assets || []) {
      const safe = path.basename(asset.fileName);
      const src = path.join(assetsDir, safe);
      if (fs.existsSync(src)) {
        folder.file(safe, fs.readFileSync(src));
      }
    }

    const buffer = await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE', compressionOptions: { level: 6 } });
    fs.writeFileSync(result.filePath, buffer);
    addRecentProject(result.filePath);
    return { ok: true, path: result.filePath };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : String(err) };
  }
}

export async function openProject(assetsDir: string): Promise<ProjectResult> {
  try {
    const result = await dialog.showOpenDialog({
      title: 'Open project',
      properties: ['openFile'],
      filters: [{ name: 'SiteCraft Project', extensions: ['zip', 'sitecraft', 'json'] }],
    });
    if (result.canceled || result.filePaths.length === 0) return { ok: false, canceled: true };

    const filePath = result.filePaths[0];
    const project = await readProjectFile(filePath, assetsDir);
    addRecentProject(filePath);
    return { ok: true, path: filePath, project };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : String(err) };
  }
}

export async function openProjectPath(filePath: string, assetsDir: string): Promise<ProjectResult> {
  try {
    if (!fs.existsSync(filePath)) return { ok: false, error: 'Project file not found.' };
    const project = await readProjectFile(filePath, assetsDir);
    addRecentProject(filePath);
    return { ok: true, path: filePath, project };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : String(err) };
  }
}
