import type { Block } from '../../../types/blocks';
import { renderLinkedText } from '../../../editor/linkText';

export default function QuoteBlock({ block }: { block: Block<'quote'> }) {
  const p = block.props as any;
  return (
    <blockquote style={{ margin: 0, padding: '14px 18px', borderLeft: '4px solid #93b8ff', background: '#f8fbff', borderRadius: '0 8px 8px 0', color: p.color || '#374151' }}>
      <p style={{ margin: 0, fontSize: 18, lineHeight: 1.7, fontStyle: 'italic', whiteSpace: 'pre-wrap' }}>
        “{renderLinkedText(p.text || 'Quote')}”
      </p>
      {p.author ? <footer style={{ marginTop: 10, fontSize: 14, color: '#6b7280', fontStyle: 'normal' }}>— {p.author}</footer> : null}
    </blockquote>
  );
}
