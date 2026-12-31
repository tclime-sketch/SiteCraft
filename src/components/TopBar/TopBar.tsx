import { useState, useRef, useEffect } from 'react';
import { useEditorStore, pageFileName } from '../../store/editorStore';
import { serializeSite, collectProjectAssets } from '../../editor/serialize';
import AIBuilderModal from '../AI/AIBuilderModal';
import SettingsPage from '../Settings/SettingsPage';
import Icon from '../UI/Icon';
import type { StaticSite } from '../../types/global';
import AssetManager from '../Assets/AssetManager';
import { externalDependencies } from '../../editor/exportWarnings';
import { brokenPageLinks } from '../../editor/pageLinks';
import ProjectStudio from '../Studio/ProjectStudio';
import TemplatePicker from '../Studio/TemplatePicker';
import PremadePicker from '../Studio/PremadePicker';
import { seoFiles, siteBase } from '../../editor/seo';

type Props = {
  onOpenStatic: (site: StaticSite) => void;
  viewCode: boolean;
  onViewCode: () => void;
  onPreview: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  zoom: number;
  onZoomChange: (zoom: number) => void;
  livePreviewVisible: boolean;
  onLivePreviewChange: (visible: boolean) => void;
  onResetPreviewPosition: () => void;
};

export default function TopBar({ onOpenStatic, viewCode, onViewCode, onPreview, theme, onToggleTheme, zoom, onZoomChange, livePreviewVisible, onLivePreviewChange, onResetPreviewPosition }: Props) {
  const pages = useEditorStore((s) => s.pages);
  const meta = useEditorStore(s => s.meta);
  const activePageId = useEditorStore((s) => s.activePageId);
  const clear = useEditorStore((s) => s.clear);
  const loadProject = useEditorStore((s) => s.loadProject);
  const [exportOpen, setExportOpen] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [showAI, setShowAI] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [assetsOpen, setAssetsOpen] = useState(false);
  const [studioOpen, setStudioOpen] = useState(false);
  const [templateOpen, setTemplateOpen] = useState(false);
  const [premadeOpen,setPremadeOpen]=useState(false);
  const [exportIds, setExportIds] = useState<string[] | null>(null);
  const [compressImages, setCompressImages] = useState(false);
  const [minify, setMinify] = useState(false);
  const [pwa,setPwa] = useState(false);
  const [exportPath, setExportPath] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setExportOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  useEffect(() => {
    if (!status) return;
    const t = setTimeout(() => setStatus(null), 3500);
    return () => clearTimeout(t);
  }, [status]);

  useEffect(() => {
    const onSave = () => { void handleSaveProject(); };
    const onPreviewEvt = () => { onPreview(); };
    window.addEventListener('sitecraft:save', onSave as any);
    window.addEventListener('sitecraft:preview', onPreviewEvt as any);
    return () => {
      window.removeEventListener('sitecraft:save', onSave as any);
      window.removeEventListener('sitecraft:preview', onPreviewEvt as any);
    };
  });

  const hasContent = pages.some((p) => p.blocks.length > 0);

  const handleNew = async () => {
    if (!hasContent && pages.length <= 1) { setSettingsOpen(false); setTemplateOpen(true); return; }
    if (window.api?.confirmNew) {
      const ok = await window.api.confirmNew();
      if (ok) { setSettingsOpen(false); setTemplateOpen(true); }
      return;
    }
    if (confirm('Clear the project and start from scratch?')) { setSettingsOpen(false); setTemplateOpen(true); }
  };

  const handleSaveProject = async () => {
    if (!window.api?.saveProject) { setStatus('Save is available in the desktop app.'); return; }
    const project = { version: 2, pages, activePageId, meta };
    const assets = collectProjectAssets(pages, meta);
    setStatus('Saving project...');
    const result = await window.api.saveProject({ project, assets });
    if (result.canceled) { setStatus(null); return; }
    if (!result.ok) { setStatus(`Save failed: ${result.error || 'Unknown error'}`); return; }
    useEditorStore.getState().markSaved(pages, result.path, meta);
    setStatus('Project saved.');
  };

  const handleOpenProject = async () => {
    if (!window.api?.openProject) { setStatus('Open is available in the desktop app.'); return; }
    if (hasContent) {
      const ok = window.confirm('Open a project and replace the current one?');
      if (!ok) return;
    }
    setStatus('Opening project...');
    const result = await window.api.openProject();
    if (result.canceled) { setStatus(null); return; }
    if (!result.ok || !result.project) { setStatus(`Open failed: ${result.error || 'Invalid project'}`); return; }
    loadProject(result.project, result.path);
    setStatus('Project loaded.');
  };

  const handleOpenRecent = async (filePath: string) => {
    if (!window.api?.openProjectPath) return;
    if (hasContent) {
      const ok = window.confirm('Open this project and replace the current one?');
      if (!ok) return;
    }
    setStatus('Opening project...');
    const result = await window.api.openProjectPath(filePath);
    if (!result.ok || !result.project) { setStatus(`Open failed: ${result.error || 'Invalid project'}`); return; }
    loadProject(result.project, result.path);
    setStatus('Project loaded.');
  };

  const handleExport = async (format: 'zip' | 'folder' | 'single') => {
    setExportOpen(false);
    if (!window.api?.exportSite) { setStatus('Export is available in the desktop app.'); return; }
    const chosen = exportIds === null ? pages : pages.filter(p => exportIds.includes(p.id));
    if (!chosen.length) { setStatus('Select at least one page to export.'); return; }
    if(format==='single'&&chosen.length!==1){setStatus('Select exactly one page for single-file HTML.');return;}
    const dependencies = externalDependencies(chosen);
    const broken = brokenPageLinks(chosen, chosen);
    const warnings = [...dependencies, ...(meta.seo.publicUrl && !siteBase(meta.seo) ? ['Public site URL is invalid; the sitemap will be empty.'] : []), ...(broken.length ? ['Some links point to missing or unselected pages.'] : [])];
    if (warnings.length && !confirm(`${warnings.join('\n')}\n\nContinue exporting?`)) return;
    const { css, pages: allHtml } = serializeSite(pages, meta);
    const htmlPages = allHtml.filter((_, i) => chosen.some(p => p.id === pages[i].id));
    const assets = collectProjectAssets(chosen, meta);
    if (window.api.listAssets) {
      try {
        const library = await window.api.listAssets();
        const large = library.filter(a => a.size > 5 * 1048576 && assets.some(ref => ref.fileName === a.fileName));
        if (large.length && !confirm(`Large assets may slow down your site:\n${large.map(a => a.fileName).join('\n')}\nExport anyway?`)) return;
      } catch (error) { setStatus(`Cannot check assets: ${String(error)}`); return; }
    }
    setStatus('Exporting...');
    const result = await window.api.exportSite({ format, css, assets, pages: htmlPages,
      files: seoFiles(htmlPages.map(p=>p.fileName),meta.seo),
      project: { version: 2, pages: chosen, meta, activePageId: chosen.some(p => p.id === activePageId) ? activePageId : chosen[0].id },
      options: { compressImages, minify, pwa: format!=='single'&&pwa } });
    if (result.canceled) { setStatus(null); return; }
    if (!result.ok) { setStatus(`Export failed: ${result.error || 'Unknown error'}`); return; }
    setExportPath(result.path || null);
    setStatus(format === 'single' ? 'Single-file HTML exported.' : format === 'zip' ? 'ZIP exported successfully.' : 'Folder exported successfully.');
  };

  return (
    <header className="topbar">
      <div className="topbar-left">
        <div className="brand">
           <img className="brand-mark" src="./icon.png" alt="SiteCraft logo" />
          <span className="brand-name">SiteCraft <span className="brand-version">{__APP_VERSION__}</span></span>
          <span className="beta-badge" title="SiteCraft Beta">BETA</span>
        </div>
        <span className="topbar-subtitle">Website editor</span>
      </div>
      <div className="topbar-right">
        <HistoryButtons />
        <button className="btn btn-ghost" onClick={()=>setPremadeOpen(true)}><Icon name="home"/>Premade sites</button>
        <button className="btn btn-ghost" onClick={() => setStudioOpen(true)}><Icon name="appearance" />Project studio</button>
        <button className="btn btn-ghost" onClick={() => setAssetsOpen(true)}>Assets</button>
        <button className="btn btn-ghost" onClick={handleOpenProject} title="Open a saved project, exported ZIP or project.json manifest">Import project</button>
        <button className="btn btn-ghost" type="button" onClick={async () => {
          if (!window.api?.openStaticSite) { setStatus('Open static site in the desktop app.'); return; }
          try {
            const site = await window.api.openStaticSite();
            if (site) onOpenStatic(site);
          } catch (error) { setStatus(String(error)); }
        }}>Open static site</button>
        <button className="btn btn-ghost" type="button" aria-pressed={viewCode} onClick={onViewCode}>View code</button>
        {status && <span className="topbar-status" role="status" title={status}>{status}</span>}
        <div className="zoom-control">
          <button className="btn btn-ghost zoom-button" type="button" title="Adjust interface zoom" onClick={() => onZoomChange(zoom >= 1.5 ? 0.7 : Math.min(1.5, Math.round((zoom + 0.1) * 10) / 10))}>
            <Icon name="search" /> {Math.round(zoom * 100)}%
          </button>
           <div className="zoom-menu">
              <button type="button" aria-label="Zoom out" onClick={() => onZoomChange(Math.max(0.7, Math.round((zoom - 0.1) * 10) / 10))}><Icon name="minus" /></button>
             <select
               className="zoom-select"
               aria-label="Interface zoom percentage"
               value={Math.round(zoom * 100)}
               onChange={(e) => onZoomChange(Math.max(0.7, Math.min(1.5, Number(e.target.value) / 100)))}
             >
               {[70, 80, 90, 100, 110, 120, 130, 140, 150].map((value) => <option key={value} value={value}>{value}%</option>)}
             </select>
              <button type="button" aria-label="Zoom in" onClick={() => onZoomChange(Math.min(1.5, Math.round((zoom + 0.1) * 10) / 10))}><Icon name="plus" /></button>
           </div>
        </div>
         <button className="btn btn-ghost settings-button" onClick={() => { setExportOpen(false); setSettingsOpen(true); }} type="button" aria-haspopup="dialog"><Icon name="settings" />Settings</button>
        <button className="btn btn-ghost" onClick={onPreview} type="button" title="Preview (Ctrl+P)"><Icon name="eye" />Preview</button>
        {exportPath && <button className="btn btn-ghost" onClick={async () => {
          try { await window.api.openExportedSite(exportPath); } catch (e) { setStatus(String(e)); }
        }}>Open exported site in browser</button>}
        <div className="export-menu" ref={menuRef}>
          <button
            className="btn btn-primary"
            onClick={() => setExportOpen((v) => !v)}
            type="button"
            aria-haspopup="menu"
            aria-expanded={exportOpen}
          >
            Export <Icon name="chevron" />
          </button>
          {exportOpen && (
            <div className="export-dropdown" role="menu">
              <fieldset style={{ padding: 8 }}><legend>Pages to export</legend>
                <button className="btn btn-ghost" onClick={() => setExportIds(null)}>Select all pages</button>
                {pages.map(page => <label key={page.id} style={{ display: 'block' }}>
                  <input type="checkbox" checked={exportIds === null || exportIds.includes(page.id)} onChange={event => {
                    const ids = exportIds ?? pages.map(p => p.id);
                    setExportIds(event.target.checked ? [...ids, page.id] : ids.filter(id => id !== page.id));
                  }} /> {page.name}
                </label>)}
              </fieldset>
              <label style={{ display: 'block', padding: 8 }}><input type="checkbox" checked={compressImages} onChange={e => setCompressImages(e.target.checked)} /> Compress PNG/JPEG images</label>
              <label style={{ display: 'block', padding: 8 }} title="Conservative whitespace minification preserves scripts and strings."><input type="checkbox" checked={minify} onChange={e => setMinify(e.target.checked)} /> Compact CSS and JavaScript</label>
              <label style={{display:'block',padding:8}} title="Offline viewing after the first online visit; requires HTTPS or localhost."><input type="checkbox" checked={pwa} onChange={e=>setPwa(e.target.checked)}/>PWA-lite offline support (ZIP/folder)</label>
              <button className="export-option" onClick={() => handleExport('zip')} type="button">
                <span className="export-option-title">Export as ZIP</span>
                <span className="export-option-desc">One file, ready to upload</span>
              </button>
              <button className="export-option" onClick={() => handleExport('folder')} type="button">
                <span className="export-option-title">Export as Folder</span>
                <span className="export-option-desc">A normal folder on your computer</span>
              </button>
              <button className="export-option" onClick={()=>handleExport('single')} type="button"><span className="export-option-title">Single-file HTML</span><span className="export-option-desc">One selected page, CSS and uploaded assets inlined</span></button>
            </div>
          )}
        </div>
      </div>
      {showAI && <AIBuilderModal onClose={() => setShowAI(false)} />}
      {assetsOpen && <AssetManager onClose={() => setAssetsOpen(false)} />}
      {studioOpen && <ProjectStudio onClose={() => setStudioOpen(false)} />}
      {templateOpen && <TemplatePicker onClose={() => setTemplateOpen(false)} />}
      {premadeOpen && <PremadePicker onClose={()=>setPremadeOpen(false)}/>}
      {settingsOpen && <SettingsPage onClose={() => setSettingsOpen(false)}
        theme={theme} onToggleTheme={onToggleTheme} zoom={zoom} onZoomChange={onZoomChange}
        livePreviewVisible={livePreviewVisible} onLivePreviewChange={onLivePreviewChange}
        onResetPreviewPosition={onResetPreviewPosition}
        onNew={handleNew} onOpen={handleOpenProject} onSave={handleSaveProject} onOpenRecent={handleOpenRecent}
        onAIBuilder={() => { setSettingsOpen(false); setShowAI(true); }} status={status} />}
    </header>
  );
}

function HistoryButtons() {
  const canUndo = useEditorStore(s => s.canUndo);
  const canRedo = useEditorStore(s => s.canRedo);
  return <div role="group" aria-label="History">
    <button className="btn btn-ghost" type="button" disabled={!canUndo} title="Undo (Ctrl+Z)" onClick={() => useEditorStore.getState().undo()}>↶ Undo</button>
    <button className="btn btn-ghost" type="button" disabled={!canRedo} title="Redo (Ctrl+Shift+Z)" onClick={() => useEditorStore.getState().redo()}>↷ Redo</button>
  </div>;
}
