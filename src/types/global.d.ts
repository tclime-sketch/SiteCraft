export type StaticSite = { id: string; name: string; sources: string[]; index: string };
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

declare global {
  const __APP_VERSION__: string;

  interface Window {
    api: {
      openExportedSite: (location: string) => Promise<void>;
      listAssets: () => Promise<{ fileName: string; size: number }[]>;
      changeAsset: (action: 'rename' | 'replace' | 'delete', name: string, label?: string) => Promise<{ fileName: string } | null>;
      openStaticSite: () => Promise<StaticSite | null>;
      readStaticFile: (id: string, name: string) => Promise<string>;
      saveStaticFile: (id: string, name: string, original: string, text: string) => Promise<void>;
      pickAsset: (kind: AssetKind) => Promise<PickedAsset | null>;
      exportSite: (payload: ExportPayload) => Promise<ExportResult>;
      saveProject: (payload: { project: any; assets: { fileName: string }[] }) => Promise<ExportResult & { project?: any }>;
      openProject: () => Promise<ExportResult & { project?: any }>;
      openProjectPath: (filePath: string) => Promise<ExportResult & { project?: any }>;
      getRecentProjects: () => Promise<{ path: string; name: string; openedAt: string }[]>;
      clearRecentProjects: () => Promise<{ ok: boolean }>;
      confirmNew: () => Promise<boolean>;
      generateAiSite: (payload: { provider: 'openrouter' | 'groq' | 'gemini' | 'opencode'; apiKey: string; model: string; prompt: string; serverUrl?: string; }) => Promise<{ ok: boolean; text?: string; error?: string }>;
    };
  }
}

export {};
