import type { Block, DividerProps } from '../../../types/blocks';

export default function DividerBlock({ block }: { block: Block<'divider'> }) {
  const p = block.props as DividerProps;
  return (
    <hr
      style={{
        border: 'none',
        borderTop: `${Math.max(1, p.thickness || 2)}px solid ${p.color || '#d1d5db'}`,
        margin: '8px 0',
        width: '100%',
      }}
    />
  );
}
