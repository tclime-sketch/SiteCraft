import type { Block } from '../../../types/blocks';
export default function InfoListBlock({ block }: { block: Block<'infoList'> }) {
  const p:any=block.props; const items=Array.isArray(p.items)?p.items:[];
  return <div style={{padding:20,border:'1px solid #e5eaf1',borderRadius:14,background:'#fff'}}>
    <div style={{fontSize:20,fontWeight:800,color:'#111827',marginBottom:14}}>{p.title||'Info'}</div>
    <div style={{display:'grid',gap:12}}>
      {items.map((it:any,i:number)=>(
        <div key={i} style={{display:'flex',gap:12,alignItems:'flex-start'}}>
          <div style={{fontSize:20,lineHeight:1}}>{it.icon||'•'}</div>
          <div><div style={{fontSize:12,color:'#6b7280',fontWeight:700,textTransform:'uppercase'}}>{it.label||''}</div><div style={{fontSize:14,color:'#1f2937',marginTop:2,whiteSpace:'pre-wrap'}}>{it.value||''}</div></div>
        </div>
      ))}
    </div>
  </div>;
}
