import type { Block } from '../../../types/blocks';
export default function BusinessHoursBlock({ block }: { block: Block<'businessHours'> }) {
  const p:any=block.props; const items=String(p.items||'').split('\n').map((s:string)=>s.trim()).filter(Boolean);
  return <div style={{padding:20,border:'1px solid #e5eaf1',borderRadius:14,background:'#fff'}}>
    <div style={{fontWeight:800,fontSize:18,marginBottom:12,color:'#111827'}}>{p.title||'Business hours'}</div>
    <div style={{display:'flex',flexDirection:'column',gap:8}}>{items.map((it:string,i:number)=>{const [a,...rest]=it.split(':'); return <div key={i} style={{display:'flex',justifyContent:'space-between',gap:12,fontSize:14}}><span style={{fontWeight:600,color:'#374151'}}>{a}</span><span style={{color:'#6b7280'}}>{rest.join(':').trim()||''}</span></div>;})}</div>
  </div>;
}
