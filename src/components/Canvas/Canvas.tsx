import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { useEditorStore } from '../../store/editorStore';
import BlockWrapper from './BlockWrapper';
import { isDarkColor } from '../../editor/colorContrast';
import { pageLayout, clampDesign, LAYOUTS, layoutColumns, pageMinimumHeight } from '../../editor/widgetDesign';
import { siteCss } from '../../editor/serialize';
import { initPageExtent } from '../../editor/pageExtent';
import Icon from '../UI/Icon';
import SelectionToolbar from './SelectionToolbar';
import { tokenVariables, tokenRules } from '../../editor/designTokens';
import { responsiveBlock, responsiveCss } from '../../editor/responsive';
import { siteArtCss, artAttributes } from '../../editor/siteArtDirection';

export default function Canvas() {
  const sourceBlocks = useEditorStore((s) => s.blocks);
  const breakpoint = useEditorStore(s => s.editingBreakpoint);
  const blocks = useMemo(() => sourceBlocks.map(b => responsiveBlock(b, breakpoint)), [sourceBlocks, breakpoint]);
  const [showHidden, setShowHidden] = useState(true);
  const selectedId = useEditorStore((s) => s.selectedId);
  const selectedIds = useEditorStore(s => s.selectedIds);
  const guides = useEditorStore(s => s.guides);
  const [marquee, setMarquee] = useState<{ x: number; y: number; endX: number; endY: number } | null>(null);
  const marqueeStart = useRef<{ x: number; y: number; ids: string[] } | null>(null);
  const selectBlock = useEditorStore((s) => s.selectBlock);
  const page = useEditorStore((s) => s.page);
  const design = useEditorStore(s => s.meta.design);
  const artDirection = useEditorStore(s => s.meta.artDirection);
  const updatePage = useEditorStore(s => s.updatePage);
  const layout = pageLayout(page.layout);

  const { setNodeRef, isOver } = useDroppable({
    id: 'canvas-dropzone',
    data: { type: 'canvas' },
  });
  const surface = useRef<HTMLDivElement | null>(null);
  const setSurface = useCallback((node: HTMLDivElement | null) => {
    surface.current=node;setNodeRef(node);
  }, [setNodeRef]);
  // Keep canvas-relative vw units in sync with layout changes (project load, breakpoint, zoom) before paint.
  useLayoutEffect(() => {
    const node=surface.current;if(!node)return;
    node.style.setProperty('--site-vw',`${node.clientWidth/100}px`);
  });
  useEffect(() => {
    const node=surface.current;if(!node)return;
    const update=()=>node.style.setProperty('--site-vw',`${node.clientWidth/100}px`);
    update();const observer=new ResizeObserver(update);observer.observe(node);
    const cleanupExtent=initPageExtent(node, ':scope > .block-wrapper');
    return ()=>{observer.disconnect();cleanupExtent();};
  }, []);

  const canvasHeight = pageMinimumHeight(blocks);
  const widgetCss = useMemo(() => `@scope (#canvas-surface) {
    ${siteCss()
      .replace(/@media\s*\(max-width:\s*(\d+)px\)/g, '@container site-viewport (max-width: $1px)')
      .replace(/(-?(?:\d+(?:\.\d+)?|\.\d+))vw\b/g, 'calc($1 * var(--site-vw, 10px))')}
    :scope.canvas-surface.freeform { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #1f2937; overflow: visible; border: 0; outline: 1px solid var(--ui-border-control); }
    :scope > .canvas-music-badge { position: absolute !important; inset: 8px 8px auto auto !important; grid-column: auto; }
    .block-wrapper { border: 0; background: transparent; }
    .block-wrapper > .site-widget-content.sb-placed { position: relative; inset: auto; width: 100%; padding: 8px; margin: 0; }
  }`, []);

  const bgStyle: CSSProperties = {
    minWidth: breakpoint === 'mobile' ? 390 : breakpoint === 'tablet' ? 820 : 760,
    width: breakpoint === 'mobile' ? 390 : breakpoint === 'tablet' ? 820 : undefined,
    minHeight: layout === 'free' ? `max(${canvasHeight}px, var(--page-content-min, 0px))` : 500,
    '--layout-gap': `${clampDesign(page.layoutGap, 0, 100, 24)}px`,
    '--layout-columns': layoutColumns(layout),
    '--layout-padding': `${clampDesign(page.layoutPadding, 0, 100, 32)}px`,
    backgroundColor: page.backgroundColor || '#ffffff',
    backgroundImage: page.backgroundImageSrc ? `url("${page.backgroundImageSrc}")` : undefined,
    backgroundSize: page.backgroundSize || 'cover',
    backgroundPosition: 'center',
    backgroundRepeat: page.backgroundSize === 'auto' ? 'repeat' : 'no-repeat',
    ...(page.useGlobalWidgetColors ? {
      '--widget-bg': page.widgetBackgroundColor,
      '--widget-text': page.widgetTextColor,
    } : {}),
  } as CSSProperties;

  return (
    <section className="canvas-panel">
      <style>{widgetCss}{tokenRules}{siteArtCss(artDirection).replace(/@media\s*\(max-width:\s*(\d+)px\)/g,'@container site-viewport (max-width: $1px)').replace(/(-?(?:\d+(?:\.\d+)?|\.\d+))vw\b/g,'calc($1 * var(--site-vw,10px))')}{responsiveCss([{ blocks: sourceBlocks, page }], breakpoint, showHidden)}</style>
      <div className="canvas-header">
        <div>
          <h2 className="canvas-title">Page</h2>
          <p className="canvas-hint">{layout === 'free' ? 'Drop widgets onto the page. Drag blocks to position them.' : 'Drop widgets onto the page. Use ↑ / ↓ on a selected widget to reorder.'}</p>
        </div>
        <select className="prop-input" aria-label="Page layout" style={{ width: 'auto' }} value={layout} onChange={event => updatePage({ layout: event.target.value as typeof layout })}>
          {LAYOUTS.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}
        </select>
        <select className="prop-input" aria-label="Canvas breakpoint" style={{ width: 'auto' }} value={breakpoint} onChange={event => useEditorStore.getState().setBreakpoint(event.target.value as typeof breakpoint)}>
          <option value="desktop">Desktop</option><option value="tablet">Tablet · 820px</option><option value="mobile">Mobile · 390px</option>
        </select>
        {breakpoint !== 'desktop' && <label><input type="checkbox" checked={showHidden} onChange={e=>setShowHidden(e.target.checked)} />Show hidden widgets</label>}
      </div>
      <SelectionToolbar />
      <div className="canvas-scroll">
        <div className={`canvas-page-viewport sb-page ${design.enabled ? 'sc-token-theme' : ''} ${artDirection?'sc-site-design':''}`} {...artAttributes(artDirection)} style={{ ...(design.enabled ? tokenVariables(design[design.active]) : {}), ...(breakpoint !== 'desktop' ? { width: breakpoint === 'mobile' ? 390 : 820, minWidth: breakpoint === 'mobile' ? 390 : 820, maxWidth: breakpoint === 'mobile' ? 390 : 820 } : {}) } as CSSProperties}>
        <div
          id="canvas-surface"
           className={`canvas-surface freeform sb-canvas sb-layout ${page.useGlobalWidgetColors ? 'sb-global-widget-theme' : ''} ${isDarkColor(page.backgroundColor) ? 'sb-dark-page' : ''} ${isOver ? 'is-over' : ''}`}
          data-layout={layout}
          ref={setSurface}
          style={bgStyle}
          onPointerDown={event => {
            if (event.button !== 0 || (event.target as HTMLElement).closest('.block-wrapper,.canvas-music-badge')) return;
            const rect = event.currentTarget.getBoundingClientRect(), scale = rect.width / event.currentTarget.offsetWidth;
            const x = (event.clientX - rect.left) / scale, y = (event.clientY - rect.top) / scale;
            const ids = event.shiftKey ? [...selectedIds] : [];
            marqueeStart.current = { x, y, ids };
            event.currentTarget.setPointerCapture(event.pointerId);
            setMarquee({ x, y, endX: x, endY: y });
            useEditorStore.getState().setSelection(ids);
          }}
          onPointerMove={event => {
            const start = marqueeStart.current;
            if (!start) return;
            const rect = event.currentTarget.getBoundingClientRect(), scale = rect.width / event.currentTarget.offsetWidth;
            const endX = (event.clientX - rect.left) / scale, endY = (event.clientY - rect.top) / scale;
            setMarquee({ ...start, endX, endY });
            const found = Array.from(event.currentTarget.querySelectorAll<HTMLElement>(':scope > .block-wrapper')).filter(el =>
              el.offsetLeft < Math.max(start.x, endX) && el.offsetLeft + el.offsetWidth > Math.min(start.x, endX) &&
              el.offsetTop < Math.max(start.y, endY) && el.offsetTop + el.offsetHeight > Math.min(start.y, endY)).map(el => el.dataset.blockId!);
            useEditorStore.getState().setSelection([...start.ids, ...found]);
          }}
          onPointerUp={event => { marqueeStart.current = null; setMarquee(null); if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId); }}
          onPointerCancel={() => { marqueeStart.current = null; setMarquee(null); }}
        >
          {page.backgroundMusicSrc && (
            <div className="canvas-music-badge" onMouseDown={(e) => e.stopPropagation()}>
              <span>♪ Background music: {page.backgroundMusicFileName || 'selected'}</span>
              <audio controls src={page.backgroundMusicSrc} loop={page.backgroundMusicLoop} style={{ height: 28, maxWidth: 260 }} />
            </div>
          )}
          {blocks.length === 0 && (
            <div className="canvas-empty freeform-empty">
              <div className="canvas-empty-icon"><Icon name="plus" /></div>
              <p className="canvas-empty-title">Drop widgets here</p>
              <p className="canvas-empty-text">Drag a widget from the bar above and place it anywhere on this page.</p>
            </div>
          )}
          {blocks.map((block) => (
            <BlockWrapper
              key={block.id}
              block={block}
              isSelected={selectedIds.includes(block.id)}
            />
          ))}
          {marquee && <div className="selection-marquee" style={{ left: Math.min(marquee.x, marquee.endX), top: Math.min(marquee.y, marquee.endY), width: Math.abs(marquee.endX - marquee.x), height: Math.abs(marquee.endY - marquee.y) }} />}
          {guides.map((guide, index) => <div key={index} className={`smart-guide guide-${guide.axis}`} style={guide.axis === 'x' ? { left: guide.value } : { top: guide.value }} />)}
        </div>
        </div>
      </div>
    </section>
  );
}
