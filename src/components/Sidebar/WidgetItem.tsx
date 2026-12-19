import { useDraggable } from '@dnd-kit/core';
import type { WidgetDef } from '../../editor/blockRegistry';
import Icon, { paletteIcon } from '../UI/Icon';

type Props = {
  widget: WidgetDef;
};

export default function WidgetItem({ widget }: Props) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `palette-${widget.type}`,
    data: { from: 'palette', type: widget.type },
  });

  return (
    <div
      ref={setNodeRef}
      className={`widget-item ${isDragging ? 'is-dragging' : ''}`}
      {...listeners}
      {...attributes}
      title={widget.description}
    >
      <span className="widget-icon"><Icon name={paletteIcon(widget.type)} /></span>
      <span className="widget-label">{widget.label}</span>
    </div>
  );
}
