import { contextBridge, ipcRenderer } from 'electron';

export type AssetKind = 'image' | 'video' | 'audio' | 'file';

export type PickedAsset = {
  src: string;
  fileName: string;
  originalPath: string;
};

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

const api = {
  openExportedSite: (location: string): Promise<void> => ipcRenderer.invoke('open-exported-site', location),
  listAssets: (): Promise<{ fileName: string; size: number }[]> => ipcRenderer.invoke('assets-list'),
  changeAsset: (action: 'rename' | 'replace' | 'delete', name: string, label?: string): Promise<{ fileName: string } | null> => ipcRenderer.invoke('assets-change', action, name, label),
  openStaticSite: () => ipcRenderer.invoke('static-open'),
  readStaticFile: (id: string, name: string) => ipcRenderer.invoke('static-read', id, name),
  saveStaticFile: (id: string, name: string, original: string, text: string) => ipcRenderer.invoke('static-save', id, name, original, text),
  pickAsset: (kind: AssetKind): Promise<PickedAsset | null> =>
    ipcRenderer.invoke('pick-asset', kind),
  exportSite: (payload: ExportPayload): Promise<ExportResult> =>
    ipcRenderer.invoke('export-site', payload),
  saveProject: (payload: { project: any; assets: { fileName: string }[] }): Promise<ExportResult & { project?: any }> =>
    ipcRenderer.invoke('save-project', payload),
  openProject: (): Promise<ExportResult & { project?: any }> =>
    ipcRenderer.invoke('open-project'),
  openProjectPath: (filePath: string): Promise<ExportResult & { project?: any }> =>
    ipcRenderer.invoke('open-project-path', filePath),
  getRecentProjects: (): Promise<{ path: string; name: string; openedAt: string }[]> =>
    ipcRenderer.invoke('get-recent-projects'),
  clearRecentProjects: (): Promise<{ ok: boolean }> =>
    ipcRenderer.invoke('clear-recent-projects'),
  confirmNew: (): Promise<boolean> => ipcRenderer.invoke('confirm-new'),
  generateAiSite: (payload: { provider: 'openrouter' | 'groq' | 'gemini' | 'opencode'; apiKey: string; model: string; prompt: string; serverUrl?: string; }): Promise<{ ok: boolean; text?: string; error?: string }> =>
    ipcRenderer.invoke('ai-generate', payload),
};

contextBridge.exposeInMainWorld('api', api);
