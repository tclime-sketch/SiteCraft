import type { Block, TextProps } from '../../../types/blocks';
import { renderLinkedText } from '../../../editor/linkText';

export default function TextBlock({ block }: { block: Block<'text'> }) {
  const p = block.props as TextProps;
  return (
    <p
      style={{
        margin: 0,
        textAlign: p.align,
        color: p.color || '#374151',
        fontSize: p.fontSize || 16,
        lineHeight: 1.7,
        whiteSpace: 'pre-wrap',
        wordWrap: 'break-word',
      }}
    >
      {renderLinkedText(p.text || 'Text')}
    </p>
  );
}
