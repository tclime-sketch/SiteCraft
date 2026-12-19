import type { Block } from '../../../types/blocks';
import { renderLinkedText } from '../../../editor/linkText';
export default function IconTextBlock({ block }: { block: Block<'iconText'> }) {
  const p: any = block.props;
  return <div style={{ textAlign: p.align || 'left', color: p.color || '#1f2937' }}>
    <div style={{ fontSize: 34, marginBottom: 8 }}>{p.icon || '⭐'}</div>
    <div style={{ fontSize: 20, fontWeight: 700, marginBottom: 6 }}>{renderLinkedText(p.title || '')}</div>
    <div style={{ fontSize: 15, lineHeight: 1.7, whiteSpace: 'pre-wrap', color: '#4b5563' }}>{renderLinkedText(p.text || '')}</div>
  </div>;
}
