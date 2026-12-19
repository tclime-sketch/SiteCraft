import { useCallback, useEffect, useMemo, useRef, type CSSProperties } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { useEditorStore } from '../../store/editorStore';
import BlockWrapper from './BlockWrapper';
import { isDarkColor } from '../../editor/colorContrast';
import { pageLayout, clampDesign, LAYOUTS, layoutColumns, pageMinimumHeight } from '../../editor/widgetDesign';
import { siteCss } from '../../editor/serialize';
import { initPageExtent } from '../../editor/pageExtent';
import Icon from '../UI/Icon';

export default function Canvas() {
  const blocks = useEditorStore((s) => s.blocks);
  const selectedId = useEditorStore((s) => s.selectedId);
  const selectBlock = useEditorStore((s) => s.selectBlock);
  const page = useEditorStore((s) => s.page);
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
    minWidth: 760,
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
      <style>{widgetCss}</style>
      <div className="canvas-header">
        <div>
          <h2 className="canvas-title">Page</h2>
          <p className="canvas-hint">{layout === 'free' ? 'Drop widgets onto the page. Drag blocks to position them.' : 'Drop widgets onto the page. Use ↑ / ↓ on a selected widget to reorder.'}</p>
        </div>
        <select className="prop-input" aria-label="Page layout" style={{ width: 'auto' }} value={layout} onChange={event => updatePage({ layout: event.target.value as typeof layout })}>
          {LAYOUTS.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}
        </select>
      </div>
      <div className="canvas-scroll">
        <div className="canvas-page-viewport sb-page">
        <div
          id="canvas-surface"
           className={`canvas-surface freeform sb-canvas sb-layout ${page.useGlobalWidgetColors ? 'sb-global-widget-theme' : ''} ${isDarkColor(page.backgroundColor) ? 'sb-dark-page' : ''} ${isOver ? 'is-over' : ''}`}
          data-layout={layout}
          ref={setSurface}
          style={bgStyle}
          onMouseDown={() => {
            selectBlock(null);
          }}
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
              isSelected={selectedId === block.id}
            />
          ))}
        </div>
        </div>
      </div>
    </section>
  );
}
