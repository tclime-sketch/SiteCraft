import type { Block } from '../../../types/blocks';
export default function SocialLinksBlock({ block }: { block: Block<'socialLinks'> }) {
  const p: any = block.props; const items = Array.isArray(p.items) ? p.items : [];
  const justify = p.align==='left'?'flex-start':p.align==='right'?'flex-end':'center';
  return <div style={{ display:'flex', gap:10, flexWrap:'wrap', justifyContent: justify }}>
    {items.map((it:any,i:number)=>(<a key={i} href={it.url||'#'} target="_blank" rel="noopener noreferrer" onClick={(e)=>e.stopPropagation()} style={{ padding:'10px 14px', borderRadius:999, background:'#eef4ff', color:'#2563eb', textDecoration:'none', fontWeight:600, fontSize:14 }}>{it.label||'Link'}</a>))}
  </div>;
}
