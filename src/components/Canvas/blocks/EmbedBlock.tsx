import type { Block } from '../../../types/blocks';

export default function EmbedBlock({ block }: { block: Block<'embed'> }) {
  const p = block.props as any;
  const code = String(p.code || '');
  return (
    <div style={{ width: '100%', minHeight: p.height || 120, border: '1px dashed #d7deea', borderRadius: 8, background: '#fff', overflow: 'hidden' }}>
      {code ? (
        <div dangerouslySetInnerHTML={{ __html: code }} />
      ) : (
        <div style={{ padding: 24, color: '#6b7280', textAlign: 'center' }}>Custom HTML embed</div>
      )}
    </div>
  );
}
