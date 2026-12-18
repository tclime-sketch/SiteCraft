export type AssetKind = 'image' | 'video' | 'audio' | 'file';

export type PickedAsset = {
  src: string;
  fileName: string;
  originalPath: string;
};

export type ExportPayload = {
  format: 'zip' | 'folder';
  html?: string;
  css: string;
  assets: { fileName: string }[];
  pages?: { fileName: string; html: string }[];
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
