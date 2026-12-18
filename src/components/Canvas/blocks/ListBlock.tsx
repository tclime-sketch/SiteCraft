import type { Block } from '../../../types/blocks';

export default function ListBlock({ block }: { block: Block<'list'> }) {
  const p = block.props as any;
  const items = String(p.items || '').split('\n').map((s: string) => s.trim()).filter(Boolean);
  const Tag = p.ordered ? 'ol' : 'ul';
  return (
    <Tag style={{ margin: 0, paddingLeft: 24, color: p.color || '#374151', fontSize: p.fontSize || 16, lineHeight: 1.8 }}>
      {items.map((item: string, i: number) => <li key={i}>{item}</li>)}
      {items.length === 0 && <li style={{ color: '#9ca3af' }}>List item</li>}
    </Tag>
  );
}
