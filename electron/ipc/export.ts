import { app, dialog, shell } from 'electron';
import * as fs from 'fs';
import * as path from 'path';
import JSZip from 'jszip';
import { validateProject } from '../projectManifest';
import { compactSource, compactHtmlScripts, compressImage } from '../exportPolish';
import { pathToFileURL } from 'node:url';
import { singleHtml, withPublishFiles } from '../publishExport';

export type ExportPayload = {
  format: 'zip' | 'folder' | 'single';
  html?: string;
  css: string;
  assets: { fileName: string }[];
  pages?: { fileName: string; html: string }[];
  project?: any;
  options?: { compressImages?: boolean; minify?: boolean; pwa?: boolean };
  files?: { fileName: string; content: string }[];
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

function safeCopyAsset(assetsDir: string, fileName: string, destDir: string, compress = false): void {
  const safeName = path.basename(fileName);
  const src = path.join(assetsDir, safeName);
  const dest = path.join(destDir, safeName);
  if (fs.existsSync(src)) {
    const data = fs.readFileSync(src);
    fs.writeFileSync(dest, compress ? compressImage(data, safeName) : data);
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
  for (const file of payload.files || []) fs.writeFileSync(path.join(outDir, safeExtraName(file.fileName)), file.content);
  if (payload.project) fs.writeFileSync(path.join(outDir, 'project.json'), JSON.stringify(validateProject(payload.project), null, 2));

  for (const asset of payload.assets) {
    safeCopyAsset(assetsDir, asset.fileName, assetsOut, payload.options?.compressImages);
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
  for (const file of payload.files || []) zip.file(safeExtraName(file.fileName), file.content);
  if (payload.project) zip.file('project.json', JSON.stringify(validateProject(payload.project), null, 2));
  const assetsFolder = zip.folder('assets');
  if (!assetsFolder) throw new Error('Failed to create assets folder in zip');

  for (const asset of payload.assets) {
    const safeName = path.basename(asset.fileName);
    const src = path.join(assetsDir, safeName);
    if (fs.existsSync(src)) {
      const data = fs.readFileSync(src);
      assetsFolder.file(safeName, payload.options?.compressImages ? compressImage(data, safeName) : data);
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
    for (const asset of payload.assets) if (!fs.existsSync(path.join(assetsDir,path.basename(asset.fileName)))) throw new Error(`Missing uploaded asset: ${asset.fileName}. Replace it before exporting.`);
    if (payload.options?.minify) payload = {
      ...payload, css: compactSource(payload.css, true),
      pages: getPages(payload).map(page => ({ ...page, html: compactHtmlScripts(page.html) })),
    };
    let result: ExportResult;
    if (payload.format === 'single') {
      const html = singleHtml(payload,assetsDir);
      const selected = await dialog.showSaveDialog({ title:'Export single-file HTML',defaultPath:'my-site.html',filters:[{name:'HTML',extensions:['html']}] });
      if (selected.canceled||!selected.filePath) return {ok:false,canceled:true};
      fs.writeFileSync(selected.filePath,html);
      exportLocations.set(selected.filePath,{format:'single',entry:''});
      return {ok:true,path:selected.filePath};
    }
    payload = withPublishFiles(payload);
    if (payload.format === 'folder') {
      result = await exportAsFolder(payload, assetsDir);
    } else result = await exportAsZip(payload, assetsDir);
    if (result.ok && result.path) {
      exportLocations.set(result.path, { format: payload.format, entry: path.basename(getPages(payload)[0].fileName) });
      if (exportLocations.size > 10) exportLocations.delete(exportLocations.keys().next().value!);
    }
    return result;
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return { ok: false, error: message };
  }
}

const exportLocations = new Map<string, { format: string; entry: string }>();
function safeExtraName(name: string) {
  if (!['sitemap.xml','robots.txt','README.md','manifest.webmanifest','sw.js','register-sw.js'].includes(name)) throw new Error('Unsupported export support file.');
  return name;
}
export async function openExportedSite(location: string) {
  const known = exportLocations.get(location);
  if (!known) throw new Error('Export the site first.');
  let entry = known.format==='single'?location:path.join(location, known.entry);
  if (known.format === 'zip') {
    const zip = await JSZip.loadAsync(fs.readFileSync(location));
    const dir = fs.mkdtempSync(path.join(app.getPath('temp'), 'sitecraft-export-'));
    for (const [name, file] of Object.entries(zip.files)) {
      if (file.dir) continue;
      if (!/^(?:[^/\\]+\.html|styles\.css|assets\/[^/\\]+|manifest\.webmanifest|sw\.js|register-sw\.js|sitemap\.xml|robots\.txt|README\.md)$/.test(name)) continue;
      const target = path.join(dir, name);
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.writeFileSync(target, await file.async('nodebuffer'));
    }
    entry = path.join(dir, known.entry);
  }
  await shell.openExternal(pathToFileURL(entry).href);
}
