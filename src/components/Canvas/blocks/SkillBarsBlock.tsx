import type { Block } from '../../../types/blocks';
export default function SkillBarsBlock({ block }: { block: Block<'skillBars'> }) {
  const p:any=block.props; const items=Array.isArray(p.items)?p.items:[];
  return <div style={{display:'grid',gap:14}}>
    {items.map((it:any,i:number)=>{ const v=Math.max(0,Math.min(100,Number(it.value)||0)); return (
      <div key={i}>
        <div style={{display:'flex',justifyContent:'space-between',fontSize:14,fontWeight:600,color:'#374151',marginBottom:6}}><span>{it.label||''}</span><span>{v}%</span></div>
        <div style={{height:12,background:'#e5e7eb',borderRadius:999,overflow:'hidden'}}><div style={{width:`${v}%`,height:'100%',background:p.color||'#2563eb',borderRadius:999}}/></div>
      </div>
    );})}
  </div>;
}
