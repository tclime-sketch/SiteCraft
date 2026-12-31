import { useEditorStore } from '../store/editorStore';
import { responsiveBlock } from './responsive';

export type Box = { id: string; x: number; y: number; width: number; height: number };
export function canvasBoxes(): Box[] {
  const canvas = document.getElementById('canvas-surface');
  if (!canvas) return [];
  const state = useEditorStore.getState();
  return state.blocks.map(source => {
    const block = responsiveBlock(source, state.editingBreakpoint);
    const el = Array.from(canvas.querySelectorAll<HTMLElement>(':scope > .block-wrapper')).find(el => el.dataset.blockId === block.id);
    return { id: block.id, x: block.x, y: block.y, width: block.width, height: el?.offsetHeight || 120 };
  });
}
export function canvasScale() {
  const canvas = document.getElementById('canvas-surface');
  return canvas ? canvas.getBoundingClientRect().width / canvas.offsetWidth || 1 : 1;
}
export function bounds(boxes: Box[]) {
  const x = Math.min(...boxes.map(b => b.x)), y = Math.min(...boxes.map(b => b.y));
  return { x, y, width: Math.max(...boxes.map(b => b.x + b.width)) - x, height: Math.max(...boxes.map(b => b.y + b.height)) - y };
}
export function snap(box: Omit<Box, 'id'>, others: Box[], width: number, height: number, resize = false) {
  const guides: { axis: 'x' | 'y'; value: number }[] = [];
  const targets = {
    x: [0, width / 2, width, ...others.flatMap(b => [b.x, b.x + b.width / 2, b.x + b.width])],
    y: [0, height / 2, height, ...others.flatMap(b => [b.y, b.y + b.height / 2, b.y + b.height])],
  };
  const find = (axis: 'x' | 'y', values: number[]) => {
    let best = 6 / canvasScale(), correction = 0, target: number | undefined;
    for (const value of values) for (const t of targets[axis]) {
      if (Math.abs(t - value) < best) { best = Math.abs(t - value); correction = t - value; target = t; }
    }
    if (target !== undefined) guides.push({ axis, value: target });
    return correction;
  };
  const dx = find('x', resize ? [box.x + box.width] : [box.x, box.x + box.width / 2, box.x + box.width]);
  const dy = resize ? 0 : find('y', [box.y, box.y + box.height / 2, box.y + box.height]);
  return { dx, dy, guides };
}
export function dragPlacement(id: string, delta: { x: number; y: number }) {
  const state = useEditorStore.getState();
  const ids = state.selectedIds.includes(id) ? state.selectedIds : [id];
  const boxes = canvasBoxes(), moving = boxes.filter(b => ids.includes(b.id));
  const canvas = document.getElementById('canvas-surface');
  if (!canvas || !moving.length) return { ids, dx: 0, dy: 0, guides: [] };
  const box = bounds(moving), scale = canvasScale();
  let dx = Math.max(-box.x, delta.x / scale), dy = Math.max(-box.y, delta.y / scale);
  const result = snap({ ...box, x: box.x + dx, y: box.y + dy }, boxes.filter(b => !ids.includes(b.id)), canvas.clientWidth, canvas.clientHeight);
  dx = Math.max(-box.x, dx + result.dx); dy = Math.max(-box.y, dy + result.dy);
  return { ids, dx, dy, guides: result.guides };
}
