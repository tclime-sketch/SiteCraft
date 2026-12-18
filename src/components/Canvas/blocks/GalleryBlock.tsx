import type { Block } from '../../../types/blocks';
export default function GalleryBlock({ block }: { block: Block<'gallery'> }) {
  const p: any = block.props;
  const images = Array.isArray(p.images) ? p.images : [];
  const cols = Math.max(1, Math.min(4, Number(p.columns) || 3));
  return <div style={{ display:'grid', gridTemplateColumns:`repeat(${cols}, 1fr)`, gap:10 }}>
    {images.map((img: any, i: number) => (
      <div key={i} style={{ minHeight: 90, background:'#f3f6fa', borderRadius:8, overflow:'hidden', border:'1px solid #e5eaf1', display:'flex', alignItems:'center', justifyContent:'center' }}>
        {img.src ? <img src={img.src} alt={img.alt||''} style={{ width:'100%', height:120, objectFit:'cover', display:'block' }} draggable={false} /> : <span style={{ color:'#94a3b8', fontSize:12 }}>Image {i+1}</span>}
      </div>
    ))}
  </div>;
}
