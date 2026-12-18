import type { Block } from '../../../types/blocks';
export default function NavLinksBlock({ block }: { block: Block<'navLinks'> }) {
  const p: any = block.props; const items = Array.isArray(p.items)?p.items:[];
  const justify = p.align==='left'?'flex-start':p.align==='right'?'flex-end':'center';
  return <div style={{ display:'flex', gap:18, flexWrap:'wrap', justifyContent:justify, padding:'14px 16px', background:p.bgColor||'#fff', border:'1px solid #e5eaf1', borderRadius:10 }}>
    {items.map((it:any,i:number)=>(<a key={i} href={it.url||'#'} target="_blank" rel="noopener noreferrer" onClick={(e)=>e.stopPropagation()} style={{ color:p.textColor||'#1f2937', textDecoration:'none', fontWeight:600, fontSize:14 }}>{it.label||'Link'}</a>))}
  </div>;
}
