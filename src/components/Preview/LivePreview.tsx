import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { useEditorStore } from '../../store/editorStore';
import SitePreviewFrame from './SitePreviewFrame';
import Icon from '../UI/Icon';

export default function LivePreview({ visible, onVisibleChange, positionReset }: {
  visible: boolean;
  onVisibleChange: (visible: boolean) => void;
  positionReset: number;
}) {
  const pages = useEditorStore((state) => state.pages);
  const activePageId = useEditorStore((state) => state.activePageId);
  const [previewPageId, setPreviewPageId] = useState(activePageId);
  const viewportRef = useRef<HTMLDivElement>(null);
  const [viewport, setViewport] = useState({ width: 338, height: 188 });
  const [canvasSize, setCanvasSize] = useState({ width: 1000, height: 600 });
  const hidden = !visible;
  const [device, setDevice] = useState(() => {
    const saved = localStorage.getItem('sitecraft-live-preview-device');
    return saved === 'mobile' || saved === 'tablet' ? saved : 'desktop';
  });
  const [position, setPosition] = useState<{ x: number; y: number } | null>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('sitecraft-live-preview-position') || 'null');
      return saved && Number.isFinite(saved.x) && Number.isFinite(saved.y) ? saved : null;
    } catch {
      return null;
    }
  });
  const dragRef = useRef<{ offsetX: number; offsetY: number } | null>(null);
  useEffect(() => {
    if (positionReset > 0) setPosition(null);
  }, [positionReset]);

  useEffect(() => { setPreviewPageId(activePageId); }, [activePageId]);
  useEffect(() => {
    const element = viewportRef.current;
    if (!element) return;
    const update = () => setViewport({ width: element.clientWidth, height: element.clientHeight });
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, [hidden]);

  useEffect(() => {
    const canvas = document.getElementById('canvas-surface');
    if (!canvas) return;
    const updateSize = () => setCanvasSize({
      width: Math.max(1, canvas.clientWidth),
      height: Math.max(1, canvas.scrollHeight),
    });
    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, []);

  const toggle = () => {
    onVisibleChange(!visible);
  };

  const startDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest('button,select')) return;
    const rect = event.currentTarget.parentElement?.getBoundingClientRect();
    if (!rect) return;
    dragRef.current = { offsetX: event.clientX - rect.left, offsetY: event.clientY - rect.top };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const moveDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragRef.current) return;
    const width = event.currentTarget.parentElement?.offsetWidth || 340;
    const height = event.currentTarget.parentElement?.offsetHeight || 224;
    const x = Math.max(8, Math.min(window.innerWidth - width - 8, event.clientX - dragRef.current.offsetX));
    const y = Math.max(8, Math.min(window.innerHeight - height - 8, event.clientY - dragRef.current.offsetY));
    const next = { x, y };
    setPosition(next);
    localStorage.setItem('sitecraft-live-preview-position', JSON.stringify(next));
  };

  const stopDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    dragRef.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
  };

  if (hidden) {
    return <button type="button" className="live-preview-peek" onClick={toggle} title="Show live preview">Live preview</button>;
  }

  const deviceWidth = device === 'mobile' ? 390 : device === 'tablet' ? 820 : canvasSize.width;
  const previewScale = Math.max(0.01, viewport.width / deviceWidth);

  return (
    <aside className="live-preview" aria-label="Live preview" style={position ? { left: position.x, top: position.y, right: 'auto', bottom: 'auto' } : undefined}>
      <div className="live-preview-header" onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={stopDrag} onPointerCancel={stopDrag}>
        <div><span className="live-preview-dot" /> Live preview</div>
        <select aria-label="Live preview device" value={device} onChange={event => {
          setDevice(event.target.value);
          localStorage.setItem('sitecraft-live-preview-device', event.target.value);
        }}>
          <option value="desktop">Desktop</option><option value="tablet">Tablet</option><option value="mobile">Mobile</option>
        </select>
        <button type="button" onClick={toggle} aria-label="Hide live preview" title="Hide live preview"><Icon name="close" /></button>
      </div>
      <div className="live-preview-window" ref={viewportRef}>
        <SitePreviewFrame pages={pages} pageId={previewPageId} onNavigate={setPreviewPageId} recordVisits={false}
          style={{ width: deviceWidth, height: canvasSize.height, transform: `scale(${previewScale})`, transformOrigin: 'top left' }} />
      </div>
    </aside>
  );
}
