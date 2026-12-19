import type { Block } from '../../../types/blocks';
export default function ProfileCardBlock({ block }: { block: Block<'profileCard'> }) {
  const p:any=block.props;
  return <div style={{border:'1px solid #e5eaf1',borderRadius:16,overflow:'hidden',background:'#fff',textAlign:'center'}}>
    {p.imageSrc ? <img src={p.imageSrc} alt="" style={{width:'100%',height:220,objectFit:'cover',display:'block'}} draggable={false}/> : <div style={{height:160,background:'#f3f6fa',display:'flex',alignItems:'center',justifyContent:'center',color:'#94a3b8'}}>Photo</div>}
    <div style={{padding:18}}><div style={{fontSize:20,fontWeight:800,color:'#111827'}}>{p.name||''}</div><div style={{marginTop:8,fontSize:14,color:'#4b5563',lineHeight:1.7,whiteSpace:'pre-wrap'}}>{p.bio||''}</div>{p.buttonLabel ? <a href={p.buttonUrl||'#'} target="_blank" rel="noopener noreferrer" onClick={e=>e.stopPropagation()} style={{display:'inline-block',marginTop:14,padding:'10px 16px',background:'#2563eb',color:'#fff',borderRadius:10,textDecoration:'none',fontWeight:700,fontSize:14}}>{p.buttonLabel}</a>:null}</div>
  </div>;
}
