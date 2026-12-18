import type { CSSProperties } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { useEditorStore } from '../../store/editorStore';
import BlockWrapper from './BlockWrapper';
import { isDarkColor } from '../../editor/colorContrast';
import { pageLayout, clampDesign, LAYOUTS, layoutColumns } from '../../editor/widgetDesign';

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

  const contentBottom = blocks.reduce((max, b) => Math.max(max, b.y + 300), 0);
  const canvasHeight = Math.max(360, contentBottom + 100);

  const bgStyle: CSSProperties = {
    minWidth: layout === 'free' ? undefined : 760,
    minHeight: layout === 'free' ? canvasHeight : 500,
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
      <div className="canvas-header">
        <div>
          <h2 className="canvas-title">Your page</h2>
          <p className="canvas-hint">{layout === 'free' ? 'Drop widgets onto the page. Drag blocks to position them.' : 'Drop widgets onto the page. Use ↑ / ↓ on a selected widget to reorder.'}</p>
        </div>
        <select className="prop-input" aria-label="Page layout" style={{ width: 'auto' }} value={layout} onChange={event => updatePage({ layout: event.target.value as typeof layout })}>
          {LAYOUTS.map(item => <option key={item.id} value={item.id}>{item.icon} {item.label}</option>)}
        </select>
      </div>
      <div className="canvas-scroll">
        <div
          id="canvas-surface"
           className={`canvas-surface freeform sb-layout ${page.useGlobalWidgetColors ? 'global-widget-theme' : ''} ${isDarkColor(page.backgroundColor) ? 'dark-page' : ''} ${isOver ? 'is-over' : ''}`}
          data-layout={layout}
          ref={setNodeRef}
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
              <div className="canvas-empty-icon">+</div>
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
    </section>
  );
}
