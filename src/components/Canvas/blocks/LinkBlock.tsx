import type { Block } from '../../../types/blocks';

export default function LinkBlock({ block }: { block: Block<'link'> }) {
  const p = block.props as any;
  const justify = p.align === 'center' ? 'center' : p.align === 'right' ? 'flex-end' : 'flex-start';
  return (
    <div style={{ display: 'flex', justifyContent: justify }}>
      <a href={p.url || '#'} target="_blank" rel="noopener noreferrer" style={{ color: p.color || '#2563eb', fontSize: p.fontSize || 18, textDecoration: 'underline', fontWeight: 600 }} onClick={(e) => e.stopPropagation()}>
        {p.label || 'Link'}
      </a>
    </div>
  );
}
