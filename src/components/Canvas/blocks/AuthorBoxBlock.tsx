import type { Block } from '../../../types/blocks';
export default function AuthorBoxBlock({ block }: { block: Block<'authorBox'> }) {
  const p:any=block.props;
  return <div style={{display:'flex',gap:16,alignItems:'center',padding:20,border:'1px solid #e5eaf1',borderRadius:14,background:'#fff'}}>
    {p.imageSrc ? <img src={p.imageSrc} alt="" style={{width:72,height:72,borderRadius:999,objectFit:'cover',flexShrink:0}} draggable={false}/> : <div style={{width:72,height:72,borderRadius:999,background:'#e5e7eb',display:'flex',alignItems:'center',justifyContent:'center',color:'#6b7280',fontWeight:700,flexShrink:0}}>A</div>}
    <div><div style={{fontSize:18,fontWeight:800,color:'#111827',marginBottom:4}}>{p.name||''}</div><div style={{fontSize:14,color:'#4b5563',lineHeight:1.7,whiteSpace:'pre-wrap'}}>{p.bio||''}</div></div>
  </div>;
}
