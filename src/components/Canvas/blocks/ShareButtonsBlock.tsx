import type { Block } from '../../../types/blocks';
export default function ShareButtonsBlock({ block }: { block: Block<'shareButtons'> }) {
  const p:any=block.props; const justify=p.align==='center'?'center':p.align==='right'?'flex-end':'flex-start';
  const u=encodeURIComponent(p.url||'https://example.com'); const t=encodeURIComponent(p.title||'Check this out');
  const items=[
    {label:'WhatsApp', href:`https://wa.me/?text=${t}%20${u}`},
    {label:'X', href:`https://twitter.com/intent/tweet?text=${t}&url=${u}`},
    {label:'Facebook', href:`https://www.facebook.com/sharer/sharer.php?u=${u}`},
    {label:'Email', href:`mailto:?subject=${t}&body=${u}`},
  ];
  return <div><div style={{fontSize:13,fontWeight:700,color:'#6b7280',marginBottom:10}}>{p.title||'Share'}</div><div style={{display:'flex',gap:8,flexWrap:'wrap',justifyContent:justify}}>{items.map((it)=>(<a key={it.label} href={it.href} target="_blank" rel="noopener noreferrer" onClick={e=>e.stopPropagation()} style={{padding:'9px 12px',borderRadius:8,background:'#f3f6fa',border:'1px solid #dbe3ee',color:'#334155',textDecoration:'none',fontSize:13,fontWeight:600}}>{it.label}</a>))}</div></div>;
}
