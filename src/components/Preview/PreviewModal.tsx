import { useEffect, useRef, useState } from 'react';
import { useEditorStore } from '../../store/editorStore';
import SitePreviewFrame from './SitePreviewFrame';

export default function PreviewModal({ onClose }: { onClose: () => void }) {
  const pages = useEditorStore(s => s.pages);
  const activePageId = useEditorStore(s => s.activePageId);
  const [previewPageId, setPreviewPageId] = useState(activePageId);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [viewport, setViewport] = useState('canvas');
  const [canvasSize, setCanvasSize] = useState(() => {
    const canvas = document.getElementById('canvas-surface');
    return {width: canvas?.clientWidth || 1200, height: canvas?.clientHeight || 700};
  });
  useEffect(() => {
    const canvas=document.getElementById('canvas-surface');
    if(!canvas)return;
    const update=()=>setCanvasSize({width:canvas.clientWidth,height:canvas.clientHeight});
    update();const observer=new ResizeObserver(update);observer.observe(canvas);
    return ()=>observer.disconnect();
  }, []);
  const previewShellRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    previewShellRef.current?.focus();
    const close = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !document.fullscreenElement) { event.stopPropagation(); onClose(); }
    };
    window.addEventListener('keydown', close);
    return () => { window.removeEventListener('keydown', close); previous?.focus(); };
  }, [onClose]);

  useEffect(() => { setPreviewPageId(activePageId); }, [activePageId]);
  useEffect(() => {
    if (!pages.some(p => p.id === previewPageId)) setPreviewPageId(activePageId);
  }, [pages, previewPageId, activePageId]);
  useEffect(() => {
    const update = () => setIsFullscreen(document.fullscreenElement === previewShellRef.current);
    document.addEventListener('fullscreenchange', update);
    return () => document.removeEventListener('fullscreenchange', update);
  }, []);

  const toggleFullscreen = async () => {
    if (document.fullscreenElement) { await document.exitFullscreen(); return; }
    if (isFullscreen) { setIsFullscreen(false); return; }
    try {
      if (!previewShellRef.current?.requestFullscreen) throw new Error('Fullscreen unavailable');
      await previewShellRef.current.requestFullscreen();
    } catch { setIsFullscreen(true); }
  };

  return <div className="preview-overlay" onMouseDown={onClose}>
    <div ref={previewShellRef} role="dialog" aria-modal="true" aria-label="Site preview" tabIndex={-1} className={`preview-shell ${isFullscreen ? 'is-fullscreen' : ''}`} onMouseDown={e => e.stopPropagation()}>
      <div className="preview-topbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <span className="preview-title">Preview</span>
          <span className="preview-subtitle">Exported site · columns stack below 560 px.</span>
          {pages.length > 1 && <select className="prop-input" style={{ width: 'auto', minWidth: 160 }} value={previewPageId} onChange={e => setPreviewPageId(e.target.value)}>
            {pages.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>}
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <select className="prop-input" style={{width:'auto'}} aria-label="Preview device" value={viewport} onChange={event => setViewport(event.target.value)}>
            <option value="canvas">Match canvas · {canvasSize.width} px</option><option value="fit">Fit window</option><option value="1200">Desktop · 1200 px</option><option value="768">Tablet · 768 px</option><option value="390">Mobile · 390 px</option>
          </select>
          <button type="button" className="btn btn-secondary" onClick={() => void toggleFullscreen()}>{isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}</button>
          <button type="button" className="btn btn-secondary" onClick={onClose}>Close</button>
        </div>
      </div>
      <div className="preview-page">
        <SitePreviewFrame pages={pages} pageId={previewPageId} onNavigate={setPreviewPageId} onEscape={onClose} style={{width:viewport === 'fit' ? '100%' : viewport === 'canvas' ? canvasSize.width : Number(viewport),height:viewport === 'canvas' ? canvasSize.height : '100%',marginInline:'auto'}} />
      </div>
    </div>
  </div>;
}
