import type { Block } from '../../../types/blocks';

export default function EmojiBlock({ block }: { block: Block<'emoji'> }) {
  const p = block.props as any;
  const justify = p.align === 'left' ? 'flex-start' : p.align === 'right' ? 'flex-end' : 'center';
  return (
    <div style={{ display: 'flex', justifyContent: justify, fontSize: p.size || 64, lineHeight: 1 }}>
      {p.emoji || '😊'}
    </div>
  );
}
