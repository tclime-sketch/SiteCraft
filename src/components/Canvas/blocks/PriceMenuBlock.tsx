import type { Block } from '../../../types/blocks';
export default function PriceMenuBlock({ block }: { block: Block<'priceMenu'> }) {
  const p:any=block.props; const items=Array.isArray(p.items)?p.items:[];
  return <div style={{padding:20,border:'1px solid #e5eaf1',borderRadius:14,background:'#fff'}}>
    <div style={{fontSize:24,fontWeight:800,color:'#111827',marginBottom:14}}>{p.title||'Menu'}</div>
    <div style={{display:'grid',gap:14}}>
      {items.map((it:any,i:number)=>(
        <div key={i} style={{display:'flex',justifyContent:'space-between',gap:16,alignItems:'flex-start',paddingBottom:12,borderBottom:i<items.length-1?'1px dashed #e5e7eb':'none'}}>
          <div><div style={{fontWeight:700,color:'#1f2937'}}>{it.name||''}</div>{it.description?<div style={{fontSize:13,color:'#6b7280',marginTop:4}}>{it.description}</div>:null}</div>
          <div style={{fontWeight:800,color:'var(--sw-accent)',whiteSpace:'nowrap'}}>{it.price||''}</div>
        </div>
      ))}
    </div>
  </div>;
}
