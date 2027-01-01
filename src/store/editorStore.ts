import { create } from 'zustand';
import { nanoid } from 'nanoid';
import type { AnyBlock, BlockType, WidgetAppearance } from '../types/blocks';
import { pageLayout, type PageLayout } from '../editor/widgetDesign';
import { defaultProps } from '../editor/blockRegistry';
import { getCatalogWidget } from '../editor/widgetCatalog';
import { defaultMeta, normalizeMeta, projectSignature, type ProjectMeta, type ComponentMaster } from '../editor/projectMeta';
import { geometryPatch, responsiveBlock, type Breakpoint, type ResponsiveOverride } from '../editor/responsive';

export type PageSettings = {
  seoTitle?: string;
  seoDescription?: string;
  layout: PageLayout;
  layoutGap: number;
  layoutPadding: number;
  backgroundColor: string;
  backgroundImageSrc: string;
  backgroundImageFileName: string;
  backgroundSize: 'cover' | 'contain' | 'auto';
  backgroundMusicSrc: string;
  backgroundMusicFileName: string;
  backgroundMusicAutoplay: boolean;
  backgroundMusicLoop: boolean;
  backgroundMusicVolume: number;
  useGlobalWidgetColors: boolean;
  widgetBackgroundColor: string;
  widgetTextColor: string;
};

export const defaultPageSettings: PageSettings = {
  layout: 'free',
  layoutGap: 24,
  layoutPadding: 32,
  backgroundColor: '#ffffff',
  backgroundImageSrc: '',
  backgroundImageFileName: '',
  backgroundSize: 'cover',
  backgroundMusicSrc: '',
  backgroundMusicFileName: '',
  backgroundMusicAutoplay: false,
  backgroundMusicLoop: true,
  backgroundMusicVolume: 50,
  useGlobalWidgetColors: false,
  widgetBackgroundColor: '#f1f5f9',
  widgetTextColor: '#1f2937',
};

export type SitePage = {
  id: string;
  name: string;
  blocks: AnyBlock[];
  page: PageSettings;
};

function slugify(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'page';
}

export function pageFileName(page: SitePage, index: number, all: SitePage[]): string {
  if (index === 0) return 'index.html';
  const base = slugify(page.name);
  let name = base;
  let n = 2;
  const used = new Set<string>(['index']);
  for (let i = 0; i < all.length; i++) {
    if (i === 0) continue;
    const b = slugify(all[i].name);
    let candidate = b;
    let k = 2;
    while (used.has(candidate)) { candidate = `${b}-${k++}`; }
    used.add(candidate);
    if (all[i].id === page.id) { name = candidate; break; }
  }
  return `${name}.html`;
}

function makePage(name: string, blocks: AnyBlock[] = [], page: PageSettings = { ...defaultPageSettings }): SitePage {
  return { id: nanoid(10), name, blocks, page: { ...defaultPageSettings, ...page } };
}

export function createDefaultPages(): SitePage[] {
  return [makePage('Home')];
}

type EditorState = {
  editingBreakpoint: Breakpoint;
  setBreakpoint: (breakpoint: Breakpoint) => void;
  setResponsive: (id: string, value: ResponsiveOverride | undefined) => void;
  meta: ProjectMeta;
  updateMeta: (patch: Partial<ProjectMeta>) => void;
  createComponent: (name: string) => string | undefined;
  insertComponent: (id: string) => void;
  updateComponent: (master: ComponentMaster) => void;
  detachComponent: (instanceId: string) => void;
  deleteComponent: (id: string) => void;
  projectId: string;
  replaceAssetReferences: (before: string, after: string) => void;
  savedContent: string;
  dirty: boolean;
  markSaved: (pages: SitePage[], path?: string, meta?: ProjectMeta) => void;
  pages: SitePage[];
  activePageId: string;
  selectedId: string | null;
  selectedIds: string[];
  setSelection: (ids: string[]) => void;
  toggleSelection: (id: string) => void;
  moveSelection: (dx: number, dy: number) => void;
  removeSelection: () => void;
  duplicateSelection: () => void;
  layerSelection: (direction: 'front' | 'back' | 'forward' | 'backward') => void;
  setPositions: (positions: { id: string; x: number; y: number }[]) => void;
  dragPreview: { ids: string[]; dx: number; dy: number } | null;
  guides: { axis: 'x' | 'y'; value: number }[];
  recordingMotionBlockId: string | null;
  // derived-like accessors for active page
  blocks: AnyBlock[];
  page: PageSettings;
  addBlock: (type: BlockType, x?: number, y?: number) => void;
  updateBlock: (id: string, patch: Record<string, any>) => void;
  setBlockAnimation: (id: string, animation: any) => void;
  setBlockAppearance: (id: string, appearance: WidgetAppearance | undefined) => void;
  setBlockDelay: (id: string, milliseconds: number) => void;
  setBlockVisibility: (id: string, visibility: { mobile?: boolean; tablet?: boolean }) => void;
  setBlockTokens: (id: string, tokens: AnyBlock['tokenOverrides']) => void;
  setBlockSpan: (id: string, full: boolean) => void;
  setBlockTimeline: (id: string, timeline: AnyBlock['timeline']) => void;
  setBlockMotion: (id: string, motion: any) => void;
  clearBlockMotion: (id: string) => void;
  setRecordingMotionBlockId: (id: string | null) => void;
  updatePage: (patch: Partial<PageSettings>) => void;
  moveBlockBy: (id: string, dx: number, dy: number) => void;
  setBlockPosition: (id: string, x: number, y: number) => void;
  resizeBlock: (id: string, width: number) => void;
  removeBlock: (id: string) => void;
  selectBlock: (id: string | null) => void;
  addPage: (name?: string) => void;
  renamePage: (id: string, name: string) => void;
  deletePage: (id: string) => void;
  duplicatePage: (id: string) => void;
  movePage: (id: string, direction: -1 | 1) => void;
  makeHomePage: (id: string) => void;
  setActivePage: (id: string) => void;
  duplicateBlock: (id: string) => void;
  cutBlock: (id: string) => void;
  pasteBlock: () => void;
  bringBlockForward: (id: string) => void;
  sendBlockBackward: (id: string) => void;
  loadProject: (data: any, identity?: string) => void;
  restoreSnapshot: (data: any) => void;
  canUndo: boolean;
  canRedo: boolean;
  beginHistoryGroup: () => void;
  endHistoryGroup: () => void;
  clear: () => void;
  undo: () => void;
  redo: () => void;
};

function defaultWidth(type: BlockType): number {
  switch (type) {
    case 'heading': return 520;
    case 'text': return 480;
    case 'image': return 420;
    case 'video': return 520;
    case 'button': return 260;
    case 'divider': return 500;
    case 'spacer': return 400;
    case 'animatedText': return 480;
    case 'list': return 360;
    case 'quote': return 460;
    case 'link': return 280;
    case 'box': return 420;
    case 'emoji': return 160;
    case 'audio': return 420;
    case 'embed': return 520;
    case 'marquee': return 600;
    case 'card': return 340;
    case 'iconText': return 360;
    case 'imageCaption': return 420;
    case 'gallery': return 620;
    case 'faq': return 520;
    case 'socialLinks': return 420;
    case 'progressBar': return 420;
    case 'codeBlock': return 460;
    case 'navLinks': return 620;
    case 'footer': return 700;
    case 'featureList': return 360;
    case 'hero': return 900;
    case 'testimonial': return 460;
    case 'pricing': return 320;
    case 'stats': return 700;
    case 'contactForm': return 460;
    case 'ctaBanner': return 900;
    case 'textDivider': return 500;
    case 'table': return 560;
    case 'announcementBar': return 900;
    case 'teamMember': return 320;
    case 'alert': return 420;
    case 'logoCloud': return 700;
    case 'timeline': return 480;
    case 'rating': return 360;
    case 'businessHours': return 360;
    case 'contactDetails': return 360;
    case 'imageLink': return 420;
    case 'newsletter': return 460;
    case 'map': return 700;
    case 'whatsappButton': return 260;
    case 'downloadButton': return 260;
    case 'badge': return 160;
    case 'sectionTitle': return 600;
    case 'profileCard': return 340;
    case 'servicesList': return 520;
    case 'imageSlider': return 700;
    case 'comparisonTable': return 620;
    case 'counter': return 260;
    case 'callout': return 520;
    case 'pdfEmbed': return 700;
    case 'cookieNotice': return 700;
    case 'banner': return 980;
    case 'splitSection': return 980;
    case 'featureGrid': return 900;
    case 'callNowButton': return 220;
    case 'emailButton': return 220;
    case 'eventCard': return 420;
    case 'skillBars': return 420;
    case 'portfolioCard': return 360;
    case 'blogPostCard': return 360;
    case 'authorBox': return 520;
    case 'quoteWithPhoto': return 520;
    case 'couponBanner': return 700;
    case 'backToTop': return 200;
    case 'whatsappFloat': return 220;
    case 'directionsButton': return 240;
    case 'shareButtons': return 420;
    case 'priceMenu': return 520;
    case 'infoList': return 420;
    default: return getCatalogWidget(type)?.width ?? 420;
  }
}

function nextY(blocks: AnyBlock[]): number {
  if (blocks.length === 0) return 40;
  let max = 40;
  for (const b of blocks) {
    const bottom = b.y + 120; // rough estimate
    if (bottom > max) max = bottom;
  }
  return max + 20;
}

function createBlock(type: BlockType, x: number, y: number): AnyBlock {
  return {
    id: nanoid(10),
    type,
    x,
    y,
    width: defaultWidth(type),
    props: defaultProps(type),
  } as AnyBlock;
}

function getActivePage(state: { pages: SitePage[]; activePageId: string }): SitePage {
  return state.pages.find((p) => p.id === state.activePageId) || state.pages[0];
}

function syncActive(state: { pages: SitePage[]; activePageId: string }): Pick<EditorState, 'blocks' | 'page'> {
  const p = getActivePage(state);
  return { blocks: p?.blocks || [], page: p?.page || { ...defaultPageSettings } };
}

function updateActivePage(state: EditorState, updater: (p: SitePage) => SitePage): Partial<EditorState> {
  const pages = state.pages.map((p) => (p.id === state.activePageId ? updater(p) : p));
  const active = pages.find((p) => p.id === state.activePageId) || pages[0];
  return { pages, blocks: active.blocks, page: active.page };
}

function normalizeBlocks(blocks: any[]): AnyBlock[] {
  if (!Array.isArray(blocks)) return [];
  return blocks.map((b: any, i: number) => {
    const type = b?.type || 'text';
    const widget = getCatalogWidget(type);
    const savedProps = b?.props && typeof b.props === 'object' ? b.props : {};
    const props = widget ? { ...defaultProps(type), ...savedProps } : { ...savedProps };
    // normalize asset srcs
    if (typeof props.fileName === 'string' && props.fileName) props.src = `asset://${props.fileName}`;
    if (typeof props.imageFileName === 'string' && props.imageFileName) props.imageSrc = `asset://${props.imageFileName}`;
    if (props.reveal && props.reveal.props && typeof props.reveal.props === 'object') {
      const rp = { ...props.reveal.props };
      if (typeof rp.fileName === 'string' && rp.fileName) rp.src = `asset://${rp.fileName}`;
      props.reveal = { ...props.reveal, props: rp };
    }
    if (Array.isArray(props.images)) {
      props.images = props.images.map((img: any) => {
        const n = { ...(img || {}) };
        if (typeof n.fileName === 'string' && n.fileName) n.src = `asset://${n.fileName}`;
        return n;
      });
    }
    if (widget && Array.isArray(props.items)) {
      props.items = props.items.map((item: any) => {
        if (typeof item === 'string') return { title: item };
        if (typeof item?.imageFileName === 'string' && item.imageFileName) {
          return { ...item, imageSrc: `asset://${item.imageFileName}` };
        }
        return item && typeof item === 'object' ? item : {};
      });
    }
    return {
      id: typeof b?.id === 'string' ? b.id : `b_${Date.now()}_${i}`,
      type,
      x: typeof b?.x === 'number' ? b.x : 40,
      y: typeof b?.y === 'number' ? b.y : 40 + i * 120,
      width: typeof b?.width === 'number' ? b.width : 420,
      animation: typeof b?.animation === 'string' ? b.animation : undefined,
      appearAfterMs: Math.max(0, Math.min(3600000, Number(b?.appearAfterMs) || 0)),
      visibility: b?.visibility && typeof b.visibility === 'object' ? { mobile: b.visibility.mobile !== false, tablet: b.visibility.tablet !== false } : undefined,
      componentLink: b?.componentLink,
      tokenOverrides: b?.tokenOverrides,
      layoutSpan: b?.layoutSpan === 'full' ? 'full' : undefined,
      siteRole: typeof b?.siteRole==='string' ? b.siteRole : undefined,
      timeline: b?.timeline,
      responsive: b?.responsive,
      appearance: b?.appearance && typeof b.appearance === 'object' ? { ...b.appearance } : undefined,
      motion: b?.motion && Array.isArray(b.motion.points) ? { durationMs: Number(b.motion.durationMs) || 1000, points: b.motion.points.map((pt:any)=>({dx:Number(pt.dx)||0, dy:Number(pt.dy)||0, t:Number(pt.t)||0})) } : undefined,
      props,
    } as AnyBlock;
  });
}

function normalizePageSettings(page: any): PageSettings {
  const p = page && typeof page === 'object' ? { ...page } : {};
  if (typeof p.backgroundImageFileName === 'string' && p.backgroundImageFileName) {
    p.backgroundImageSrc = `asset://${p.backgroundImageFileName}`;
  }
  if (typeof p.backgroundMusicFileName === 'string' && p.backgroundMusicFileName) {
    p.backgroundMusicSrc = `asset://${p.backgroundMusicFileName}`;
  }
  return { ...defaultPageSettings, ...p, layout: pageLayout(p.layout) };
}

function unwrapProjectData(data: any): any {
  if (!data || typeof data !== 'object') return data;
  if (Array.isArray(data.pages) || Array.isArray(data.blocks)) return data;
  // common wrappers from AI responses
  for (const k of ['project', 'site', 'data', 'result', 'output']) {
    const v = (data as any)[k];
    if (v && typeof v === 'object' && (Array.isArray(v.pages) || Array.isArray(v.blocks))) return v;
  }
  return data;
}

function loadProjectData(raw: any): { pages: SitePage[]; activePageId: string } {
  const data = unwrapProjectData(raw);
  // v2 multi-page
  if (data && Array.isArray(data.pages)) {
    const pages: SitePage[] = data.pages.map((p: any, idx: number) => ({
      id: typeof p?.id === 'string' ? p.id : nanoid(10),
      name: typeof p?.name === 'string' && p.name.trim() ? p.name : (idx === 0 ? 'Home' : `Page ${idx + 1}`),
      blocks: normalizeBlocks(p?.blocks || []),
      page: normalizePageSettings(p?.page || {}),
    }));
    const safePages = pages.length > 0 ? pages : createDefaultPages();
    const activePageId =
      typeof data.activePageId === 'string' && safePages.some((p) => p.id === data.activePageId)
        ? data.activePageId
        : safePages[0].id;
    return { pages: safePages, activePageId };
  }
  // v1 single-page
  const blocks = normalizeBlocks(data?.blocks || []);
  const page = normalizePageSettings(data?.page || {});
  const home = makePage('Home', blocks, page);
  return { pages: [home], activePageId: home.id };
}

const initialPages = createDefaultPages();
type Snapshot = { pages: SitePage[]; meta: ProjectMeta; activePageId: string; selectedId: string | null; selectedIds: string[] };
type History = { past: Snapshot[]; future: Snapshot[]; current?: Snapshot; savedContent?: string };
const histories = new Map<string, History>();
let projectIdentity = nanoid();
let history: History = { past: [], future: [] };
let historyApplying = false;
let groupDepth = 0;
let groupRecorded = false;
let lastEditKey = '';
let lastEditTime = 0;
let blockClipboard: AnyBlock[] | null = null;

function snapshot(state: Pick<EditorState, 'pages' | 'meta' | 'activePageId' | 'selectedId' | 'selectedIds'>): Snapshot {
  return JSON.parse(JSON.stringify({ pages: state.pages, meta: state.meta, activePageId: state.activePageId, selectedId: state.selectedId, selectedIds: state.selectedIds }));
}

function instantiate(master: ComponentMaster, instanceId: string, x: number, y: number, previous: AnyBlock[] = []): AnyBlock[] {
  const ids = new Map(master.blocks.map(b => [b.id, previous.find(p => p.componentLink?.slotId === b.id)?.id || nanoid(10)]));
  return master.blocks.map(source => {
    const b = JSON.parse(JSON.stringify(source)) as AnyBlock;
    if ((b.props as any).targetBlockId) (b.props as any).targetBlockId = ids.get((b.props as any).targetBlockId) || (b.props as any).targetBlockId;
    return { ...b, id: ids.get(b.id)!, x: b.x + x, y: b.y + y, componentLink: { masterId: master.id, instanceId, slotId: b.id } };
  });
}

// Coalesce only edits to the same fields of the same object. Structural
// operations (add/delete/duplicate/reorder) are always distinct commands.
function editKey(before: SitePage[], after: SitePage[]): string {
  if (before.map(p => p.id).join() !== after.map(p => p.id).join()) return '';
  const keys: string[] = [];
  after.forEach((page, i) => {
    const old = before[i];
    if (old.blocks.map(b => b.id).join() !== page.blocks.map(b => b.id).join()) { keys.push('structural'); return; }
    if (old.name !== page.name) keys.push(`${page.id}:name`);
    Object.keys(page.page).forEach(key => {
      if (JSON.stringify((old.page as any)[key]) !== JSON.stringify((page.page as any)[key])) keys.push(`${page.id}:page:${key}`);
    });
    page.blocks.forEach((block, j) => {
      const previous = old.blocks[j] as any;
      Object.keys({ ...previous, ...block }).forEach(key => {
        if (key === 'props' || key === 'appearance') {
          const oldFields = previous[key] || {}, fields = (block as any)[key] || {};
          Object.keys({ ...oldFields, ...fields }).forEach(prop => {
            if (JSON.stringify(oldFields[prop]) !== JSON.stringify(fields[prop])) keys.push(`${block.id}:${key}:${prop}`);
          });
        } else if (JSON.stringify(previous[key]) !== JSON.stringify((block as any)[key])) keys.push(`${block.id}:${key}`);
      });
    });
  });
  return keys.includes('structural') ? '' : keys.sort().join('|');
}
function metaEditKey(before: ProjectMeta, after: ProjectMeta): string {
  const paths: string[] = [];
  const compare = (a: any, b: any, path: string) => {
    if (JSON.stringify(a) === JSON.stringify(b)) return;
    if (a && b && typeof a === 'object' && typeof b === 'object' && !Array.isArray(a) && !Array.isArray(b)) {
      for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) compare(a[key], b[key], path + '.' + key);
    } else paths.push(path);
  };
  compare(before,after,'meta');
  return paths.length === 1 && /^meta\.(design|seo)\./.test(paths[0]) ? paths[0] : '';
}

export const useEditorStore = create<EditorState>((set, get) => ({
  editingBreakpoint: 'desktop',
  setBreakpoint: editingBreakpoint => set({ editingBreakpoint }),
  setResponsive: (id, value) => set(state => state.editingBreakpoint === 'desktop' ? {} : updateActivePage(state, p => ({ ...p, blocks: p.blocks.map(b => b.id === id ? { ...b, responsive: { ...b.responsive, [state.editingBreakpoint]: value } } : b) }))),
  meta: defaultMeta(),
  updateMeta: patch => set(state => ({ meta: { ...state.meta, ...patch } })),
  createComponent: name => {
    const state = get(), selected = state.blocks.filter(b => state.selectedIds.includes(b.id));
    if (!selected.length || !name.trim()) return;
    const x = Math.min(...selected.map(b => b.x)), y = Math.min(...selected.map(b => b.y));
    const master: ComponentMaster = { id: nanoid(10), name: name.trim(), blocks: selected.map(b => ({ ...JSON.parse(JSON.stringify(b)), x: b.x - x, y: b.y - y, componentLink: undefined })) };
    const instanceId = nanoid(10);
    set({
      meta: { ...state.meta, components: [...state.meta.components, master] },
      ...updateActivePage(state, p => ({ ...p, blocks: p.blocks.map(b => selected.includes(b) ? { ...b, componentLink: { masterId: master.id, instanceId, slotId: b.id } } : b) })),
    });
    return master.id;
  },
  insertComponent: id => set(state => {
    const master = state.meta.components.find(m => m.id === id);
    if (!master) return {};
    const blocks = instantiate(master, nanoid(10), 40, nextY(state.blocks));
    return { ...updateActivePage(state, p => ({ ...p, blocks: [...p.blocks, ...blocks] })), selectedIds: blocks.map(b => b.id), selectedId: blocks.at(-1)?.id || null };
  }),
  updateComponent: master => set(state => {
    const old = state.meta.components.find(m => m.id === master.id);
    if (!old || !master.blocks.length) return {};
    const pages = state.pages.map(page => {
      const instances = new Set(page.blocks.filter(b => b.componentLink?.masterId === master.id).map(b => b.componentLink!.instanceId));
      let blocks = [...page.blocks];
      instances.forEach(instanceId => {
        const previous = blocks.filter(b => b.componentLink?.instanceId === instanceId);
        const anchor = previous[0], oldSlot = old.blocks.find(b => b.id === anchor.componentLink!.slotId);
        const x = anchor.x - (oldSlot?.x || 0), y = anchor.y - (oldSlot?.y || 0);
        const insertAt = blocks.indexOf(anchor);
        blocks = blocks.filter(b => b.componentLink?.instanceId !== instanceId);
        blocks.splice(insertAt, 0, ...instantiate(master, instanceId, x, y, previous));
      });
      return { ...page, blocks };
    });
    return { pages, meta: { ...state.meta, components: state.meta.components.map(m => m.id === master.id ? master : m) }, ...syncActive({ pages, activePageId: state.activePageId }) };
  }),
  detachComponent: instanceId => set(state => {
    const pages = state.pages.map(p => ({ ...p, blocks: p.blocks.map(b => b.componentLink?.instanceId === instanceId ? { ...b, componentLink: undefined } : b) }));
    return { pages, ...syncActive({ pages, activePageId: state.activePageId }) };
  }),
  deleteComponent: id => {
    get().beginHistoryGroup();
    const instances = new Set(get().pages.flatMap(p => p.blocks.filter(b => b.componentLink?.masterId === id).map(b => b.componentLink!.instanceId)));
    instances.forEach(instance => get().detachComponent(instance));
    get().updateMeta({ components: get().meta.components.filter(m => m.id !== id) });
    get().endHistoryGroup();
  },
  replaceAssetReferences: (before, after) => set(state => {
    const replace = (value: any): any => {
      if (typeof value === 'string') {
        if (value === before) return after;
        if (value === `asset://${before}` || value === `assets/${before}` || value === `assets/${encodeURIComponent(before)}`) return `asset://${after}`;
        return value;
      }
      if (Array.isArray(value)) return value.map(replace);
      if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, replace(item)]));
      return value;
    };
    const pages = replace(state.pages) as SitePage[];
    return { pages, meta: replace(state.meta), ...syncActive({ pages, activePageId: state.activePageId }) };
  }),
  projectId: projectIdentity,
  savedContent: projectSignature(initialPages, defaultMeta()),
  dirty: false,
  markSaved: (pages, path, meta = get().meta) => {
    const savedContent = projectSignature(pages, meta);
    if (path && path !== projectIdentity) {
      histories.set(projectIdentity, { ...history, current: snapshot(get()), savedContent });
      projectIdentity = path;
    }
    set({ projectId: projectIdentity, savedContent, dirty: projectSignature(get().pages, get().meta) !== savedContent });
  },
  pages: initialPages,
  activePageId: initialPages[0].id,
  selectedId: null,
  selectedIds: [],
  dragPreview: null,
  guides: [],
  setSelection: ids => set(state => {
    const instances = new Set(state.blocks.filter(b => ids.includes(b.id) && b.componentLink).map(b => b.componentLink!.instanceId));
    const valid = state.blocks.filter(b => ids.includes(b.id) || (b.componentLink && instances.has(b.componentLink.instanceId))).map(b => b.id);
    return { selectedIds: valid, selectedId: valid[valid.length - 1] || null };
  }),
  toggleSelection: id => {
    const state = get(), ids = state.selectedIds;
    const link = state.blocks.find(b => b.id === id)?.componentLink;
    const members = link ? state.blocks.filter(b => b.componentLink?.instanceId === link.instanceId).map(b => b.id) : [id];
    state.setSelection(ids.includes(id) ? ids.filter(item => !members.includes(item)) : [...ids, ...members]);
  },
  moveSelection: (dx, dy) => set(state => {
    const selected = state.blocks.filter(b => state.selectedIds.includes(b.id)).map(b => responsiveBlock(b, state.editingBreakpoint));
    if (!selected.length) return {};
    dx = Math.max(dx, -Math.min(...selected.map(b => b.x)));
    dy = Math.max(dy, -Math.min(...selected.map(b => b.y)));
    return updateActivePage(state, p => ({ ...p, blocks: p.blocks.map(b => {
      const current = responsiveBlock(b, state.editingBreakpoint);
      return state.selectedIds.includes(b.id) ? geometryPatch(b, { x: Math.round(current.x + dx), y: Math.round(current.y + dy) }, state.editingBreakpoint) : b;
    }) }));
  }),
  removeSelection: () => set(state => ({
    ...updateActivePage(state, p => ({ ...p, blocks: p.blocks.filter(b => !state.selectedIds.includes(b.id)) })),
    selectedIds: [], selectedId: null,
  })),
  duplicateSelection: () => set(state => {
    const sources = state.blocks.filter(b => state.selectedIds.includes(b.id));
    const ids = new Map(sources.map(b => [b.id, nanoid(10)]));
    const instances = new Map(sources.filter(b => b.componentLink).map(b => [b.componentLink!.instanceId, nanoid(10)]));
    const copies = sources.map(source => {
      const b = JSON.parse(JSON.stringify(source)) as AnyBlock;
      if ((b.props as any).targetBlockId && ids.has((b.props as any).targetBlockId)) (b.props as any).targetBlockId = ids.get((b.props as any).targetBlockId);
      return { ...b, id: ids.get(b.id)!, x: b.x + 24, y: b.y + 24, componentLink: b.componentLink ? { ...b.componentLink, instanceId: instances.get(b.componentLink.instanceId)! } : undefined };
    });
    return { ...updateActivePage(state, p => ({ ...p, blocks: [...p.blocks, ...copies] })), selectedIds: copies.map(b => b.id), selectedId: copies.at(-1)?.id || null };
  }),
  setPositions: positions => set(state => updateActivePage(state, p => ({ ...p, blocks: p.blocks.map(b => {
    const pos = positions.find(item => item.id === b.id);
    return pos ? geometryPatch(b, { x: Math.max(0, Math.round(pos.x)), y: Math.max(0, Math.round(pos.y)) }, state.editingBreakpoint) : b;
  }) }))),
  layerSelection: direction => set(state => updateActivePage(state, p => {
    let blocks = [...p.blocks];
    const selected = (b: AnyBlock) => state.selectedIds.includes(b.id);
    if (direction === 'front') blocks = [...blocks.filter(b => !selected(b)), ...blocks.filter(selected)];
    if (direction === 'back') blocks = [...blocks.filter(selected), ...blocks.filter(b => !selected(b))];
    if (direction === 'forward') {
      for (let i = blocks.length - 2; i >= 0; i--) if (selected(blocks[i]) && !selected(blocks[i + 1])) [blocks[i], blocks[i + 1]] = [blocks[i + 1], blocks[i]];
    }
    if (direction === 'backward') {
      for (let i = 1; i < blocks.length; i++) if (selected(blocks[i]) && !selected(blocks[i - 1])) [blocks[i], blocks[i - 1]] = [blocks[i - 1], blocks[i]];
    }
    return { ...p, blocks };
  })),
  canUndo: false,
  canRedo: false,
  beginHistoryGroup: () => { if (!groupDepth++) groupRecorded = false; lastEditKey = ''; },
  endHistoryGroup: () => { groupDepth = Math.max(0, groupDepth - 1); lastEditKey = ''; },
  recordingMotionBlockId: null,
  blocks: initialPages[0].blocks,
  page: initialPages[0].page,

  addBlock: (type, x, y) =>
    set((state) => {
      const active = getActivePage(state);
      const px = typeof x === 'number' ? Math.max(0, Math.round(x)) : 40;
      const py = typeof y === 'number' ? Math.max(0, Math.round(y)) : nextY(active.blocks);
      const block = createBlock(type, px, py);
      if (state.editingBreakpoint !== 'desktop') block.responsive = { [state.editingBreakpoint]: { x: px, y: py, width: Math.min(block.width, state.editingBreakpoint === 'mobile' ? 350 : 780) } };
      const next = updateActivePage(state as EditorState, (p) => ({ ...p, blocks: [...p.blocks, block] }));
      return { ...next, selectedId: block.id };
    }),

  updateBlock: (id, patch) =>
    set((state) => updateActivePage(state as EditorState, (p) => ({
      ...p,
      blocks: p.blocks.map((b) => (b.id === id ? ({ ...b, props: { ...b.props, ...patch } } as AnyBlock) : b)),
    }))),

  setBlockAnimation: (id, animation) =>
    set((state) => updateActivePage(state as EditorState, (p) => ({
      ...p,
      blocks: p.blocks.map((b) => (b.id === id ? ({ ...b, animation } as AnyBlock) : b)),
    }))), 

  setBlockDelay: (id, milliseconds) =>
    set((state) => updateActivePage(state as EditorState, (p) => ({
      ...p,
      blocks: p.blocks.map((b) => b.id === id ? { ...b, appearAfterMs: Math.max(0, Math.min(3600000, milliseconds || 0)) } : b),
    }))),
  setBlockVisibility: (id, visibility) => set(state => updateActivePage(state, p => ({
    ...p, blocks: p.blocks.map(b => b.id === id ? { ...b, visibility } : b),
  }))),
  setBlockTokens: (id, tokenOverrides) => set(state => updateActivePage(state, p => ({ ...p, blocks: p.blocks.map(b => b.id === id ? { ...b, tokenOverrides } : b) }))),
  setBlockSpan: (id, full) => set(state => updateActivePage(state,p=>({...p,blocks:p.blocks.map(b=>b.id===id?{...b,layoutSpan:full?'full':undefined}:b)}))),
  setBlockTimeline: (id, timeline) => set(state => updateActivePage(state, p => ({ ...p, blocks: p.blocks.map(b => b.id === id ? { ...b, timeline } : b) }))),

  setBlockAppearance: (id, appearance) =>
    set(state => updateActivePage(state as EditorState, page => ({
      ...page, blocks: page.blocks.map(block => block.id === id ? { ...block, appearance } : block),
    }))),

  setBlockMotion: (id, motion) =>
    set((state) => updateActivePage(state as EditorState, (p) => ({
      ...p,
      blocks: p.blocks.map((b) => (b.id === id ? ({ ...b, motion } as AnyBlock) : b)),
    }))),

  clearBlockMotion: (id) =>
    set((state) => updateActivePage(state as EditorState, (p) => ({
      ...p,
      blocks: p.blocks.map((b) => (b.id === id ? ({ ...b, motion: undefined } as AnyBlock) : b)),
    }))),

  setRecordingMotionBlockId: (id) => set({ recordingMotionBlockId: id }),

  moveBlockBy: (id, dx, dy) =>
    set((state) => updateActivePage(state as EditorState, (p) => ({
      ...p,
      blocks: p.blocks.map((b) => { const current = responsiveBlock(b, state.editingBreakpoint); return b.id === id ? geometryPatch(b, { x: Math.max(0, Math.round(current.x + dx)), y: Math.max(0, Math.round(current.y + dy)) }, state.editingBreakpoint) : b; }),
    }))),

  setBlockPosition: (id, x, y) =>
    set((state) => updateActivePage(state as EditorState, (p) => ({
      ...p,
      blocks: p.blocks.map((b) => (b.id === id ? geometryPatch(b, { x: Math.max(0, Math.round(x)), y: Math.max(0, Math.round(y)) }, state.editingBreakpoint) : b)),
    }))),

  resizeBlock: (id, width) =>
    set((state) => updateActivePage(state as EditorState, (p) => ({
      ...p,
      blocks: p.blocks.map((b) => (b.id === id ? geometryPatch(b, { width: Math.max(120, Math.round(width)) }, state.editingBreakpoint) : b)),
    }))),

  removeBlock: (id) =>
    set((state) => {
      const next = updateActivePage(state as EditorState, (p) => ({ ...p, blocks: p.blocks.filter((b) => b.id !== id) }));
      return { ...next, selectedId: state.selectedId === id ? null : state.selectedId };
    }),

  selectBlock: (id) => get().setSelection(id ? [id] : []),

  updatePage: (patch) =>
    set((state) => updateActivePage(state as EditorState, (p) => ({ ...p, page: { ...p.page, ...patch } }))),

  addPage: (name) =>
    set((state) => {
      const base = name?.trim() || `Page ${state.pages.length + 1}`;
      const page = makePage(base);
      const pages = [...state.pages, page];
      return { pages, activePageId: page.id, selectedId: null, blocks: page.blocks, page: page.page };
    }),

  renamePage: (id, name) =>
    set((state) => {
      const clean = name.trim();
      if (!clean) return {};
      const pages = state.pages.map((p) => (p.id === id ? { ...p, name: clean } : p));
      return { pages, ...syncActive({ pages, activePageId: state.activePageId }) };
    }),

  deletePage: (id) =>
    set((state) => {
      if (state.pages.length <= 1) return {};
      const pages = state.pages.filter((p) => p.id !== id);
      const activePageId = state.activePageId === id ? pages[0].id : state.activePageId;
      return { pages, activePageId, selectedId: null, ...syncActive({ pages, activePageId }) };
    }),

  duplicatePage: (id) =>
    set((state) => {
      const src = state.pages.find((p) => p.id === id);
      if (!src) return {};
      const blockIds = new Map(src.blocks.map(b => [b.id, nanoid(10)]));
      const instanceIds = new Map(src.blocks.filter(b => b.componentLink).map(b => [b.componentLink!.instanceId, nanoid(10)]));
      const copy: SitePage = {
        id: nanoid(10),
        name: `${src.name} copy`,
        blocks: src.blocks.map((b) => {
          const props = JSON.parse(JSON.stringify(b.props));
          if (props.targetBlockId) props.targetBlockId = blockIds.get(props.targetBlockId) || '';
          return { ...b, id: blockIds.get(b.id)!, props, componentLink: b.componentLink ? { ...b.componentLink, instanceId: instanceIds.get(b.componentLink.instanceId)! } : undefined };
        }) as AnyBlock[],
        page: { ...src.page },
      };
      const idx = state.pages.findIndex((p) => p.id === id);
      const pages = [...state.pages.slice(0, idx + 1), copy, ...state.pages.slice(idx + 1)];
      return { pages, activePageId: copy.id, selectedId: null, blocks: copy.blocks, page: copy.page };
    }),

  setActivePage: (id) =>
    set((state) => {
      if (!state.pages.some((p) => p.id === id)) return {};
      return { activePageId: id, selectedId: null, ...syncActive({ pages: state.pages, activePageId: id }) };
    }),

  movePage: (id, direction) =>
    set((state) => {
      const idx = state.pages.findIndex((p) => p.id === id);
      if (idx < 0) return {};
      const nextIdx = idx + direction;
      if (nextIdx < 0 || nextIdx >= state.pages.length) return {};
      const pages = [...state.pages];
      const [item] = pages.splice(idx, 1);
      pages.splice(nextIdx, 0, item);
      return { pages, ...syncActive({ pages, activePageId: state.activePageId }) };
    }),

  makeHomePage: (id) =>
    set((state) => {
      const idx = state.pages.findIndex((p) => p.id === id);
      if (idx <= 0) return {};
      const pages = [...state.pages];
      const [item] = pages.splice(idx, 1);
      pages.unshift(item);
      return { pages, ...syncActive({ pages, activePageId: state.activePageId }) };
    }),

  duplicateBlock: (id) =>
    set((state) => {
      const active = getActivePage(state);
      const src = active.blocks.find((b) => b.id === id);
      if (!src) return {};
      const copy = { ...JSON.parse(JSON.stringify(src)), componentLink: undefined, id: nanoid(10), x: (src.x || 0) + 24, y: (src.y || 0) + 24 } as AnyBlock;
      const next = updateActivePage(state as EditorState, (p) => ({ ...p, blocks: [...p.blocks, copy] }));
      return { ...next, selectedId: copy.id };
    }),

  cutBlock: (id) =>
    set((state) => {
      const active = getActivePage(state);
      const source = active.blocks.find((block) => block.id === id);
      if (!source) return {};
      const sources = active.blocks.filter(b => state.selectedIds.includes(b.id) || b.id === id);
      blockClipboard = JSON.parse(JSON.stringify(sources));
      const next = updateActivePage(state as EditorState, (p) => ({ ...p, blocks: p.blocks.filter(b => !sources.includes(b)) }));
      return { ...next, selectedId: null, selectedIds: [] };
    }),

  pasteBlock: () =>
    set((state) => {
      if (!blockClipboard) return {};
      const active = getActivePage(state);
      const ids = new Map(blockClipboard.map(b => [b.id, nanoid(10)]));
      const instances = new Map(blockClipboard.filter(b => b.componentLink).map(b => [b.componentLink!.instanceId, nanoid(10)]));
      const copies = blockClipboard.map(source => {
        const b = JSON.parse(JSON.stringify(source)) as AnyBlock;
        if ((b.props as any).targetBlockId && ids.has((b.props as any).targetBlockId)) (b.props as any).targetBlockId = ids.get((b.props as any).targetBlockId);
        return { ...b, id: ids.get(b.id)!, x: b.x + 24, y: b.y + 24, componentLink: b.componentLink ? { ...b.componentLink, instanceId: instances.get(b.componentLink.instanceId)! } : undefined };
      });
      let pasted: AnyBlock[] = copies;
      for (const instanceId of new Set(copies.filter(b=>b.componentLink).map(b=>b.componentLink!.instanceId))) {
        const members = pasted.filter(b=>b.componentLink?.instanceId===instanceId);
        const master = state.meta.components.find(m=>m.id===members[0].componentLink!.masterId);
        if (!master) { pasted = pasted.map(b=>b.componentLink?.instanceId===instanceId?{...b,componentLink:undefined}:b); continue; }
        const anchor = members[0], slot = master.blocks.find(b=>b.id===anchor.componentLink!.slotId);
        const index = pasted.indexOf(anchor);
        pasted = pasted.filter(b=>b.componentLink?.instanceId!==instanceId);
        pasted.splice(index,0,...instantiate(master,instanceId,anchor.x-(slot?.x||0),anchor.y-(slot?.y||0),members));
      }
      const next = updateActivePage(state as EditorState, (p) => ({ ...p, blocks: [...p.blocks, ...pasted] }));
      return { ...next, selectedId: pasted.at(-1)?.id || null, selectedIds: pasted.map(b => b.id) };
    }),

  bringBlockForward: (id) =>
    set((state) => updateActivePage(state as EditorState, (p) => {
      const idx = p.blocks.findIndex((b) => b.id === id);
      if (idx < 0 || idx === p.blocks.length - 1) return p;
      const blocks = [...p.blocks];
      const [item] = blocks.splice(idx, 1);
      blocks.splice(idx + 1, 0, item);
      return { ...p, blocks };
    })),

  sendBlockBackward: (id) =>
    set((state) => updateActivePage(state as EditorState, (p) => {
      const idx = p.blocks.findIndex((b) => b.id === id);
      if (idx <= 0) return p;
      const blocks = [...p.blocks];
      const [item] = blocks.splice(idx, 1);
      blocks.splice(idx - 1, 0, item);
      return { ...p, blocks };
    })),

  restoreSnapshot: data => set(() => {
    const loaded = loadProjectData(data);
    return { ...loaded, meta: normalizeMeta(data.meta), selectedId: null, selectedIds: [], recordingMotionBlockId: null, ...syncActive(loaded) };
  }),
  loadProject: (data, identity) => {
    histories.set(projectIdentity, { ...history, current: snapshot(get()), savedContent: get().savedContent });
    projectIdentity = identity || `data:${JSON.stringify(data)}`;
    history = histories.get(projectIdentity) || { past: [], future: [] };
    const loaded = history.current || { ...loadProjectData(data), meta: normalizeMeta(unwrapProjectData(data)?.meta), selectedId: null, selectedIds: [] };
    const savedContent = history.savedContent ?? projectSignature(loaded.pages, loaded.meta);
    historyApplying = true;
    groupDepth = 0; lastEditKey = '';
    set({ ...loaded, projectId: projectIdentity, savedContent, dirty: projectSignature(loaded.pages, loaded.meta) !== savedContent, recordingMotionBlockId: null, canUndo: history.past.length > 0, canRedo: history.future.length > 0, ...syncActive(loaded) });
    historyApplying = false;
  },

  clear: () => {
      histories.set(projectIdentity, { ...history, current: snapshot(get()), savedContent: get().savedContent });
      projectIdentity = nanoid();
      history = { past: [], future: [] };
      groupDepth = 0; lastEditKey = '';
      const pages = createDefaultPages();
      historyApplying = true;
      const meta = defaultMeta();
      set({ pages, meta, projectId: projectIdentity, savedContent: projectSignature(pages, meta), dirty: false, activePageId: pages[0].id, selectedId: null, recordingMotionBlockId: null, canUndo: false, canRedo: false, blocks: pages[0].blocks, page: pages[0].page });
      historyApplying = false;
  },
  undo: () => {
    const previous = history.past.pop();
    if (!previous) return;
    history.future.push(snapshot(get()));
    historyApplying = true;
    lastEditKey = ''; groupDepth = 0;
    set({ ...previous, recordingMotionBlockId: null, canUndo: history.past.length > 0, canRedo: true, ...syncActive(previous) });
    historyApplying = false;
  },
  redo: () => {
    const next = history.future.pop();
    if (!next) return;
    history.past.push(snapshot(get()));
    historyApplying = true;
    lastEditKey = ''; groupDepth = 0;
    set({ ...next, recordingMotionBlockId: null, canUndo: true, canRedo: history.future.length > 0, ...syncActive(next) });
    historyApplying = false;
  },
}));

useEditorStore.subscribe((state, previous) => {
  const valid = state.selectedIds.filter(id => state.blocks.some(b => b.id === id));
  if (state.selectedId !== previous.selectedId && !state.selectedIds.includes(state.selectedId || '')) {
    useEditorStore.setState({ selectedIds: state.selectedId ? [state.selectedId] : [] });
  } else if (valid.length !== state.selectedIds.length) useEditorStore.setState({ selectedIds: valid });
  if (state.pages !== previous.pages || state.meta !== previous.meta) {
    const dirty = projectSignature(state.pages, state.meta) !== state.savedContent;
    if (state.dirty !== dirty) useEditorStore.setState({ dirty });
  }
  if (historyApplying || (state.pages === previous.pages && state.meta === previous.meta)) return;
  if (projectSignature(state.pages, state.meta) === projectSignature(previous.pages, previous.meta)) return;
  const key = state.meta !== previous.meta ? metaEditKey(previous.meta, state.meta) : editKey(previous.pages, state.pages);
  const now = Date.now();
  const merge = groupDepth ? groupRecorded : key && key === lastEditKey && now - lastEditTime < 650;
  if (!merge) history.past.push(snapshot(previous));
  if (groupDepth) groupRecorded = true;
  history.future.length = 0;
  lastEditKey = key; lastEditTime = now;
  useEditorStore.setState({ canUndo: true, canRedo: false });
});
