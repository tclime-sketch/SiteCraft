import type { Block } from '../../../types/blocks';
export default function ImageCaptionBlock({ block }: { block: Block<'imageCaption'> }) {
  const p: any = block.props;
  const justify = p.align === 'left' ? 'flex-start' : p.align === 'right' ? 'flex-end' : 'center';
  return <div style={{ display:'flex', flexDirection:'column', alignItems: justify }}>
    {p.src ? <img src={p.src} alt="" style={{ width: `${p.width || 100}%`, maxWidth:'100%', borderRadius:8, display:'block' }} draggable={false} /> : <div className="image-placeholder"><div className="image-placeholder-icon">🖼</div><div className="image-placeholder-text">No image selected</div></div>}
    {p.caption ? <div style={{ marginTop: 8, fontSize: 13, color: '#6b7280', textAlign: p.align || 'center' }}>{p.caption}</div> : null}
  </div>;
}
