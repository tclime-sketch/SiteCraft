import type { Block } from '../../../types/blocks';
export default function FooterBlock({ block }: { block: Block<'footer'> }) {
  const p: any = block.props; const links = Array.isArray(p.links)?p.links:[];
  return <div style={{ background:p.bgColor||'#111827', color:p.textColor||'#f9fafb', padding:'20px 18px', borderRadius:10 }}>
    <div style={{ fontSize:14, marginBottom: links.length?10:0 }}>{p.text||''}</div>
    <div style={{ display:'flex', gap:14, flexWrap:'wrap' }}>
      {links.map((l:any,i:number)=>(<a key={i} href={l.url||'#'} target="_blank" rel="noopener noreferrer" onClick={(e)=>e.stopPropagation()} style={{ color:p.textColor||'#f9fafb', opacity:0.85, fontSize:13 }}>{l.label||'Link'}</a>))}
    </div>
  </div>;
}
