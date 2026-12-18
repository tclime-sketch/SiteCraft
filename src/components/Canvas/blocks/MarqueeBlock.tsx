import type { Block } from '../../../types/blocks';

export default function MarqueeBlock({ block }: { block: Block<'marquee'> }) {
  const p = block.props as any;
  const duration = Math.max(3, 22 - Number(p.speed || 10));
  return (
    <div style={{ overflow: 'hidden', whiteSpace: 'nowrap', width: '100%' }}>
      <div style={{ display: 'inline-block', paddingLeft: '100%', animation: `sb-marquee ${duration}s linear infinite`, color: p.color || '#2563eb', fontSize: p.fontSize || 20, fontWeight: 600 }}>
        {p.text || 'Scrolling text'}
      </div>
    </div>
  );
}
