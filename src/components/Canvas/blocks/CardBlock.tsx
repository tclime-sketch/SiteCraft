import type { Block } from '../../../types/blocks';
import { renderLinkedText } from '../../../editor/linkText';

export default function CardBlock({ block }: { block: Block<'card'> }) {
  const p = block.props as any;
  return (
    <div style={{ background: p.bgColor || '#fff', border: '1px solid #e5eaf1', borderRadius: 14, overflow: 'hidden', boxShadow: '0 2px 8px rgba(15,23,42,0.06)' }}>
      {p.imageSrc ? (
        <img src={p.imageSrc} alt="" style={{ width: '100%', height: 180, objectFit: 'cover', display: 'block' }} draggable={false} />
      ) : (
        <div style={{ height: 140, background: '#f3f6fa', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8', fontSize: 14 }}>Card image</div>
      )}
      <div style={{ padding: 16 }}>
        <div style={{ fontSize: 20, fontWeight: 700, color: '#1f2937', marginBottom: 8 }}>{renderLinkedText(p.title || 'Card title')}</div>
        <div style={{ fontSize: 14, color: '#4b5563', lineHeight: 1.7, whiteSpace: 'pre-wrap', marginBottom: p.buttonLabel ? 14 : 0 }}>{renderLinkedText(p.text || '')}</div>
        {p.buttonLabel ? (
          <a href={p.buttonUrl || '#'} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()} style={{ display: 'inline-block', padding: '9px 16px', background: '#2563eb', color: '#fff', borderRadius: 8, textDecoration: 'none', fontSize: 14, fontWeight: 600 }}>
            {p.buttonLabel}
          </a>
        ) : null}
      </div>
    </div>
  );
}
