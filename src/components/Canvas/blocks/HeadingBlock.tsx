import type { Block, HeadingProps } from '../../../types/blocks';
import { renderLinkedText } from '../../../editor/linkText';

export default function HeadingBlock({ block }: { block: Block<'heading'> }) {
  const p = block.props as HeadingProps;
  const Tag = (`h${p.level || 1}`) as any;
  const sizeMap: Record<number, number> = { 1: 36, 2: 28, 3: 22 };
  return (
    <Tag
      style={{
        margin: 0,
        textAlign: p.align,
        color: p.color || '#1f2937',
        fontSize: sizeMap[p.level] || 36,
        lineHeight: 1.2,
        fontWeight: 700,
        wordWrap: 'break-word',
      }}
    >
      {renderLinkedText(p.text || 'Heading')}
    </Tag>
  );
}
