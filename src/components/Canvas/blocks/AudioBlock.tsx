import type { Block } from '../../../types/blocks';

export default function AudioBlock({ block }: { block: Block<'audio'> }) {
  const p = block.props as any;
  if (!p.src) {
    return <div className="video-placeholder"><div className="video-placeholder-icon">♫</div><div className="video-placeholder-text">No audio selected</div><div className="video-placeholder-sub">Choose an audio file in properties.</div></div>;
  }
  return (
    <div style={{ padding: 14, background: '#f8fafc', border: '1px solid #e5eaf1', borderRadius: 10 }}>
      {p.title ? <div style={{ fontSize: 14, fontWeight: 600, color: '#334155', marginBottom: 8 }}>{p.title}</div> : null}
      <audio controls src={p.src} style={{ width: '100%' }} />
    </div>
  );
}
