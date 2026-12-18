import type { Block } from '../../../types/blocks';
export default function EventCardBlock({ block }: { block: Block<'eventCard'> }) {
  const p:any=block.props;
  return <div style={{border:'1px solid #e5eaf1',borderRadius:14,background:'#fff',padding:20}}>
    <div style={{display:'inline-block',padding:'4px 10px',background:'#eef4ff',color:'#2563eb',borderRadius:999,fontSize:12,fontWeight:700,marginBottom:10}}>Event</div>
    <div style={{fontSize:22,fontWeight:800,color:'#111827',marginBottom:10}}>{p.title||''}</div>
    <div style={{fontSize:14,color:'#374151',display:'grid',gap:4,marginBottom:10}}>
      {p.date && <div><b>Date:</b> {p.date}</div>}
      {p.time && <div><b>Time:</b> {p.time}</div>}
      {p.location && <div><b>Location:</b> {p.location}</div>}
    </div>
    <div style={{fontSize:14,color:'#4b5563',lineHeight:1.7,whiteSpace:'pre-wrap',marginBottom:p.buttonLabel?14:0}}>{p.description||''}</div>
    {p.buttonLabel ? <a href={p.buttonUrl||'#'} onClick={e=>e.stopPropagation()} style={{display:'inline-block',padding:'10px 16px',background:'#2563eb',color:'#fff',borderRadius:10,textDecoration:'none',fontWeight:700}}>{p.buttonLabel}</a>:null}
  </div>;
}
