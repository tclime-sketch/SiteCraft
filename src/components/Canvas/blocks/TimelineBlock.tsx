import type { Block } from '../../../types/blocks';
export default function TimelineBlock({ block }: { block: Block<'timeline'> }) {
  const p:any=block.props; const items=Array.isArray(p.items)?p.items:[];
  return <div style={{display:'flex',flexDirection:'column',gap:0}}>
    {items.map((it:any,i:number)=>(<div key={i} style={{display:'flex',gap:14}}>
      <div style={{display:'flex',flexDirection:'column',alignItems:'center'}}><div style={{width:14,height:14,borderRadius:999,background:p.color||'#2563eb',marginTop:4}}/>{i<items.length-1?<div style={{width:2,flex:1,background:'#dbe3ee',minHeight:28}}/>:null}</div>
      <div style={{paddingBottom:18}}><div style={{fontWeight:700,color:'#111827',marginBottom:4}}>{it.title||''}</div><div style={{fontSize:14,color:'#4b5563',lineHeight:1.7,whiteSpace:'pre-wrap'}}>{it.text||''}</div></div>
    </div>))}
  </div>;
}
