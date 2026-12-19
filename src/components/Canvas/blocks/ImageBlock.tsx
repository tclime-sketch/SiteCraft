import type { Block, ImageProps } from '../../../types/blocks';

export default function ImageBlock({ block }: { block: Block<'image'> }) {
  const p = block.props as ImageProps;
  const justify = p.align === 'left' ? 'flex-start' : p.align === 'right' ? 'flex-end' : 'center';
  if (!p.src) {
    return (
      <div className="image-placeholder">
        <div className="image-placeholder-icon">🖼</div>
        <div className="image-placeholder-text">No image selected</div>
        <div className="image-placeholder-sub">Choose an image in the properties panel.</div>
      </div>
    );
  }
  return (
    <div style={{ display: 'flex', justifyContent: justify, width: '100%' }}>
      <img
        src={p.src}
        alt={p.alt || ''}
        style={{
          width: `${Math.min(100, Math.max(10, p.width || 80))}%`,
          maxWidth: '100%',
          height: 'auto',
          display: 'block',
          borderRadius: 8,
        }}
        draggable={false}
      />
    </div>
  );
}
