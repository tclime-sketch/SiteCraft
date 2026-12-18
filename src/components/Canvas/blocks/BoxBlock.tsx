import type { Block } from '../../../types/blocks';
import { renderLinkedText } from '../../../editor/linkText';

export default function BoxBlock({ block }: { block: Block<'box'> }) {
  const p = block.props as any;
  return (
    <div style={{ background: p.bgColor || '#eff6ff', color: p.textColor || '#1e3a5f', border: `1px solid ${p.borderColor || '#bfdbfe'}`, borderRadius: 12, padding: 18 }}>
      {p.title ? <div style={{ fontWeight: 700, fontSize: 18, marginBottom: 8 }}>{renderLinkedText(p.title)}</div> : null}
      <div style={{ fontSize: 15, lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>{renderLinkedText(p.text || '')}</div>
    </div>
  );
}
