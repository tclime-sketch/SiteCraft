import { useEditorStore } from '../../store/editorStore';
import { bounds, canvasBoxes } from '../../editor/canvasGeometry';

export default function SelectionToolbar() {
  const ids = useEditorStore(s => s.selectedIds);
  const layout = useEditorStore(s => s.page.layout);
  if (!ids.length) return null;
  function align(mode: string) {
    const boxes = canvasBoxes().filter(b => ids.includes(b.id));
    const area = bounds(boxes);
    if (mode.startsWith('distribute')) {
      if (boxes.length < 3) return;
      const horizontal = mode === 'distribute-x';
      boxes.sort((a, b) => horizontal ? a.x - b.x : a.y - b.y);
      const start = horizontal ? area.x : area.y;
      const size = horizontal ? area.width : area.height;
      const gap = (size - boxes.reduce((sum, b) => sum + (horizontal ? b.width : b.height), 0)) / (boxes.length - 1);
      let cursor = start;
      const positions = boxes.map(b => {
        const pos = { id: b.id, x: horizontal ? cursor : b.x, y: horizontal ? b.y : cursor };
        cursor += (horizontal ? b.width : b.height) + gap;
        return pos;
      });
      useEditorStore.getState().setPositions(positions);
      return;
    }
    useEditorStore.getState().setPositions(boxes.map(b => ({ id: b.id,
      x: mode === 'left' ? area.x : mode === 'center' ? area.x + (area.width - b.width) / 2 : mode === 'right' ? area.x + area.width - b.width : b.x,
      y: mode === 'top' ? area.y : mode === 'middle' ? area.y + (area.height - b.height) / 2 : mode === 'bottom' ? area.y + area.height - b.height : b.y,
    })));
  }
  return <div className="selection-toolbar" role="toolbar" aria-label="Selection tools">
    <span>{ids.length} selected</span>
    {['left', 'center', 'right', 'top', 'middle', 'bottom', 'distribute-x', 'distribute-y'].map(mode =>
      <button className="btn btn-ghost" key={mode} disabled={layout !== 'free' || ids.length < (mode.startsWith('distribute') ? 3 : 2)} onClick={() => align(mode)}>{mode === 'distribute-x' ? 'Distribute horizontally' : mode === 'distribute-y' ? 'Distribute vertically' : `Align ${mode}`}</button>)}
    {(['front', 'back', 'forward', 'backward'] as const).map(mode =>
      <button className="btn btn-ghost" key={mode} onClick={() => useEditorStore.getState().layerSelection(mode)}>{mode === 'front' ? 'Bring to front' : mode === 'back' ? 'Send to back' : mode === 'forward' ? 'Bring forward' : 'Send backward'}</button>)}
    <button className="btn btn-ghost" onClick={() => useEditorStore.getState().removeSelection()}>Delete selection</button>
  </div>;
}
