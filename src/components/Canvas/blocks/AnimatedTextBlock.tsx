import type { Block } from '../../../types/blocks';
import { renderLinkedText } from '../../../editor/linkText';

export default function AnimatedTextBlock({ block }: { block: Block<'animatedText'> }) {
  const p = block.props as any;
  const anim = p.animation || 'fade';
  return (
    <div
      className={`sb-animtext sb-animtext-${anim}`}
      style={{
        margin: 0,
        textAlign: p.align || 'left',
        color: p.color || '#2563eb',
        fontSize: p.fontSize || 32,
        fontWeight: 700,
        lineHeight: 1.25,
        whiteSpace: 'pre-wrap',
      }}
    >
      {renderLinkedText(p.text || 'Animated text!')}
    </div>
  );
}
