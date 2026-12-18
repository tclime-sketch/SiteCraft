import type { Block } from '../../../types/blocks';
export default function ServicesListBlock({ block }: { block: Block<'servicesList'> }) {
  const p:any=block.props; const items=Array.isArray(p.items)?p.items:[];
  return <div style={{display:'grid',gap:12}}>{items.map((it:any,i:number)=>(<div key={i} style={{padding:16,border:'1px solid #e5eaf1',borderRadius:12,background:'#fff'}}><div style={{fontWeight:700,fontSize:17,color:'#111827',marginBottom:6}}>{it.title||''}</div><div style={{fontSize:14,color:'#4b5563',lineHeight:1.7,whiteSpace:'pre-wrap'}}>{it.text||''}</div></div>))}</div>;
}
