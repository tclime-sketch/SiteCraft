import type { Block } from '../../../types/blocks';
export default function ImageLinkBlock({ block }: { block: Block<'imageLink'> }) {
  const p:any=block.props; const justify=p.align==='left'?'flex-start':p.align==='right'?'flex-end':'center';
  const img = p.src ? <img src={p.src} alt={p.alt||''} style={{width:`${p.width||100}%`,maxWidth:'100%',borderRadius:8,display:'block'}} draggable={false}/> : <div className="image-placeholder"><div className="image-placeholder-icon">🖼</div><div className="image-placeholder-text">No image selected</div></div>;
  return <div style={{display:'flex',justifyContent:justify}}><a href={p.url||'#'} target="_blank" rel="noopener noreferrer" onClick={e=>e.stopPropagation()} style={{display:'block',width:p.src?`${p.width||100}%`:'100%'}}>{img}</a></div>;
}
