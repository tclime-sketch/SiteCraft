import type { Block } from '../../../types/blocks';
export default function StatsBlock({ block }: { block: Block<'stats'> }) {
  const p:any=block.props; const items=Array.isArray(p.items)?p.items:[];
  return <div style={{ display:'grid', gridTemplateColumns:`repeat(${Math.max(1,items.length)},1fr)`, gap:16, padding:'10px 0' }}>
    {items.map((it:any,i:number)=>(<div key={i} style={{ textAlign:'center', padding:'10px' }}><div style={{ fontSize:34, fontWeight:800, color:p.color||'#2563eb' }}>{it.value||''}</div><div style={{ marginTop:6, fontSize:14, color:'#6b7280', fontWeight:600 }}>{it.label||''}</div></div>))}
  </div>;
}
