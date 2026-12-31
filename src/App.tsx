import { useEffect, useState } from 'react';
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import TopBar from './components/TopBar/TopBar';
import Sidebar from './components/Sidebar/Sidebar';
import Canvas from './components/Canvas/Canvas';
import PropertiesPanel from './components/Properties/PropertiesPanel';
import PreviewModal from './components/Preview/PreviewModal';
import LivePreview from './components/Preview/LivePreview';
import PageTabs from './components/Pages/PageTabs';
import Recovery from './components/Recovery/Recovery';
import { canvasScale, dragPlacement } from './editor/canvasGeometry';
import StaticWorkspace from './components/StaticSite/StaticWorkspace';
import WidgetSource from './components/StaticSite/WidgetSource';
import type { StaticSite } from './types/global';
import Icon, { paletteIcon } from './components/UI/Icon';
import { useEditorStore } from './store/editorStore';
import { WIDGETS } from './editor/blockRegistry';
import type { BlockType } from './types/blocks';
import './styles/widgetEffects.css';
import './styles/widgetDesign.css';
import './styles/widgetFoundation.css';
import './styles/widgetIdentities.css';

type Theme = 'light' | 'dark';

function getInitialTheme(): Theme {
  const saved = localStorage.getItem('sitecraft-theme');
  return saved === 'dark' ? 'dark' : 'light';
}

export default function App() {
  const addBlock = useEditorStore((s) => s.addBlock);
  const moveBlockBy = useEditorStore((s) => s.moveBlockBy);
  const [activePaletteType, setActivePaletteType] = useState<BlockType | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [staticSite, setStaticSite] = useState<StaticSite | null>(null);
  const [viewCode, setViewCode] = useState(false);
  const [theme, setTheme] = useState<Theme>(getInitialTheme);
  const [zoom, setZoom] = useState(() => Math.min(1.5, Math.max(0.7, Math.round((Number(localStorage.getItem('sitecraft-zoom')) || 1) * 10) / 10)));
  const [livePreviewVisible, setLivePreviewVisible] = useState(() => localStorage.getItem('sitecraft-live-preview-hidden') !== 'true');
  const [previewPositionReset, setPreviewPositionReset] = useState(0);

  useEffect(() => {
    localStorage.setItem('sitecraft-live-preview-hidden', String(!livePreviewVisible));
  }, [livePreviewVisible]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('sitecraft-theme', theme);
  }, [theme]);

  useEffect(() => {
    const next = Math.min(1.5, Math.max(0.7, Number(zoom) || 1));
    document.documentElement.style.setProperty('--app-zoom', String(next));
    localStorage.setItem('sitecraft-zoom', String(next));
  }, [zoom]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (showPreview || staticSite) return;
      if (document.querySelector('dialog[open]')) return;
      if (e.defaultPrevented) return;
      const target = e.target as HTMLElement | null;
      const tag = (target?.tagName || '').toLowerCase();
      const typing = tag === 'input' || tag === 'textarea' || tag === 'select' || target?.isContentEditable;

      const state = useEditorStore.getState();
      const selectedId = state.selectedId;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) state.redo();
        else state.undo();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        state.redo();
        return;
      }
      if (typing) return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'x' && selectedId) {
        e.preventDefault();
        state.cutBlock(selectedId);
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'v') {
        e.preventDefault();
        state.pasteBlock();
        return;
      }

      if ((e.key === 'Delete' || e.key === 'Backspace') && selectedId) {
        e.preventDefault();
        state.removeSelection();
        return;
      }
      if (e.key === 'Escape') {
        state.selectBlock(null);
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd' && selectedId) {
        e.preventDefault();
        state.duplicateSelection();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        window.dispatchEvent(new CustomEvent('sitecraft:save'));
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'p') {
        e.preventDefault();
        window.dispatchEvent(new CustomEvent('sitecraft:preview'));
        return;
      }

      const nudge = (dx: number, dy: number) => {
        if (!selectedId) return;
        e.preventDefault();
        if (state.page.layout && state.page.layout !== 'free') {
          state.layerSelection(dx + dy > 0 ? 'forward' : 'backward');
          return;
        }
        const step = e.shiftKey ? 10 : 1;
        state.moveSelection(dx * step, dy * step);
      };
      if (e.key === 'ArrowLeft') return nudge(-1, 0);
      if (e.key === 'ArrowRight') return nudge(1, 0);
      if (e.key === 'ArrowUp') return nudge(0, -1);
      if (e.key === 'ArrowDown') return nudge(0, 1);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showPreview, staticSite]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 4 },
    }),
  );

  const handleDragStart = (event: DragStartEvent) => {
    const data = event.active.data.current;
    if (data?.from === 'canvas-block') {
      const state = useEditorStore.getState();
      if (!state.selectedIds.includes(String(event.active.id))) state.selectBlock(String(event.active.id));
      state.beginHistoryGroup();
    }
    if (data?.from === 'palette') {
      setActivePaletteType(data.type as BlockType);
    } else {
      setActivePaletteType(null);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over, delta } = event;
    setActivePaletteType(null);

    const activeData = active.data.current;
    if (!activeData) return;

    // Move an existing block on the canvas
    if (activeData.from === 'canvas-block') {
      if (delta.x !== 0 || delta.y !== 0) {
        const placement = dragPlacement(String(active.id), delta);
        useEditorStore.getState().moveSelection(placement.dx, placement.dy);
      }
      useEditorStore.getState().endHistoryGroup();
      useEditorStore.setState({ dragPreview: null, guides: [] });
      return;
    }

    // Drop a new widget from the palette onto the canvas
    if (activeData.from === 'palette') {
      if (!over) return;
      const type = activeData.type as BlockType;
      const canvas = document.getElementById('canvas-surface');
      const translated = active.rect.current.translated;

      if (canvas && translated) {
        const rect = canvas.getBoundingClientRect();
        const x = (translated.left - rect.left) / canvasScale();
        const y = (translated.top - rect.top) / canvasScale();
        addBlock(type, Math.max(0, x), Math.max(0, y));
      } else {
        addBlock(type, 40, 40);
      }
    }
  };

  const activeWidget = activePaletteType
    ? WIDGETS.find((w) => w.type === activePaletteType)
    : null;

  if (staticSite) return <div className="app"><Recovery /><StaticWorkspace site={staticSite} onClose={() => setStaticSite(null)} /></div>;

  return (
    <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}
      onDragMove={event => {
        if (event.active.data.current?.from !== 'canvas-block') return;
        const placement = dragPlacement(String(event.active.id), event.delta);
        useEditorStore.setState({ dragPreview: placement, guides: placement.guides });
      }}
      onDragCancel={() => { useEditorStore.getState().endHistoryGroup(); useEditorStore.setState({ dragPreview: null, guides: [] }); }}>
      <div className="app">
        <Recovery />
        <TopBar
          onOpenStatic={setStaticSite}
          viewCode={viewCode}
          onViewCode={() => setViewCode(value => !value)}
          onPreview={() => setShowPreview(true)}
          theme={theme}
          onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
          zoom={zoom}
          onZoomChange={setZoom}
          livePreviewVisible={livePreviewVisible}
          onLivePreviewChange={setLivePreviewVisible}
          onResetPreviewPosition={() => {
            localStorage.removeItem('sitecraft-live-preview-position');
            setPreviewPositionReset(value => value + 1);
          }}
        />
        <Sidebar />
        <div className="app-body">
          <div className="workspace">
            <div className="workspace-main">
              <PageTabs />
              <Canvas />
            </div>
            {viewCode ? <WidgetSource /> : <PropertiesPanel />}
          </div>
        </div>
        <LivePreview visible={livePreviewVisible} onVisibleChange={setLivePreviewVisible} positionReset={previewPositionReset} />
      </div>
      <DragOverlay>
        {activeWidget ? (
          <div className="widget-drag-overlay">
            <span className="widget-drag-icon"><Icon name={paletteIcon(activeWidget.type)} /></span>
            <span>{activeWidget.label}</span>
          </div>
        ) : null}
      </DragOverlay>
      {showPreview && <PreviewModal onClose={() => setShowPreview(false)} />}
    </DndContext>
  );
}
