import { dialog } from 'electron';
import * as fs from 'fs';
import * as path from 'path';
import JSZip from 'jszip';
import { validateProject } from '../projectManifest';

export type ExportPayload = {
  format: 'zip' | 'folder';
  html?: string;
  css: string;
  assets: { fileName: string }[];
  pages?: { fileName: string; html: string }[];
  project?: any;
};

export type ExportResult = {
  ok: boolean;
  canceled?: boolean;
  path?: string;
  error?: string;
};

function ensureDir(dir: string): void {
  fs.mkdirSync(dir, { recursive: true });
}

function safeCopyAsset(assetsDir: string, fileName: string, destDir: string): void {
  const safeName = path.basename(fileName);
  const src = path.join(assetsDir, safeName);
  const dest = path.join(destDir, safeName);
  if (fs.existsSync(src)) {
    fs.copyFileSync(src, dest);
  }
}

function getPages(payload: ExportPayload): { fileName: string; html: string }[] {
  if (Array.isArray(payload.pages) && payload.pages.length > 0) return payload.pages;
  return [{ fileName: 'index.html', html: payload.html || '' }];
}

async function exportAsFolder(payload: ExportPayload, assetsDir: string): Promise<ExportResult> {
  const result = await dialog.showOpenDialog({
    title: 'Choose a folder to export your site',
    properties: ['openDirectory', 'createDirectory'],
  });
  if (result.canceled || result.filePaths.length === 0) {
    return { ok: false, canceled: true };
  }

  const outDir = result.filePaths[0];
  const assetsOut = path.join(outDir, 'assets');
  ensureDir(assetsOut);

  for (const page of getPages(payload)) {
    const safeName = path.basename(page.fileName || 'index.html');
    fs.writeFileSync(path.join(outDir, safeName), page.html, 'utf-8');
  }
  fs.writeFileSync(path.join(outDir, 'styles.css'), payload.css, 'utf-8');
  if (payload.project) fs.writeFileSync(path.join(outDir, 'project.json'), JSON.stringify(validateProject(payload.project), null, 2));

  for (const asset of payload.assets) {
    safeCopyAsset(assetsDir, asset.fileName, assetsOut);
  }

  return { ok: true, path: outDir };
}

async function exportAsZip(payload: ExportPayload, assetsDir: string): Promise<ExportResult> {
  const result = await dialog.showSaveDialog({
    title: 'Export site as ZIP',
    defaultPath: 'my-site.zip',
    filters: [{ name: 'ZIP archive', extensions: ['zip'] }],
  });
  if (result.canceled || !result.filePath) {
    return { ok: false, canceled: true };
  }

  const zip = new JSZip();
  for (const page of getPages(payload)) {
    const safeName = path.basename(page.fileName || 'index.html');
    zip.file(safeName, page.html);
  }
  zip.file('styles.css', payload.css);
  if (payload.project) zip.file('project.json', JSON.stringify(validateProject(payload.project), null, 2));
  const assetsFolder = zip.folder('assets');
  if (!assetsFolder) throw new Error('Failed to create assets folder in zip');

  for (const asset of payload.assets) {
    const safeName = path.basename(asset.fileName);
    const src = path.join(assetsDir, safeName);
    if (fs.existsSync(src)) {
      const data = fs.readFileSync(src);
      assetsFolder.file(safeName, data);
    }
  }

  const buffer = await zip.generateAsync({
    type: 'nodebuffer',
    compression: 'DEFLATE',
    compressionOptions: { level: 6 },
  });
  fs.writeFileSync(result.filePath, buffer);

  return { ok: true, path: result.filePath };
}

export async function exportSite(payload: ExportPayload, assetsDir: string): Promise<ExportResult> {
  try {
    if (payload.format === 'folder') {
      return await exportAsFolder(payload, assetsDir);
    }
    return await exportAsZip(payload, assetsDir);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return { ok: false, error: message };
  }
}
