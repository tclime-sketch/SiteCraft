import type { Block, SpacerProps } from '../../../types/blocks';

export default function SpacerBlock({ block }: { block: Block<'spacer'> }) {
  const p = block.props as SpacerProps;
  const h = Math.max(8, p.height || 40);
  return (
    <div
      style={{
        height: h,
        width: '100%',
        borderRadius: 6,
        background: 'repeating-linear-gradient(45deg, #f3f4f6, #f3f4f6 6px, #fafafa 6px, #fafafa 12px)',
        border: '1px dashed #e5e7eb',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#9ca3af',
        fontSize: 12,
      }}
    >
      {h}px space
    </div>
  );
}
