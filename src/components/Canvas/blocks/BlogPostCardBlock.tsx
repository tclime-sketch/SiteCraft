import type { Block } from '../../../types/blocks';
export default function BlogPostCardBlock({ block }: { block: Block<'blogPostCard'> }) {
  const p:any=block.props;
  return <div style={{border:'1px solid #e5eaf1',borderRadius:14,overflow:'hidden',background:'#fff'}}>
    {p.imageSrc ? <img src={p.imageSrc} alt="" style={{width:'100%',height:190,objectFit:'cover',display:'block'}} draggable={false}/> : <div style={{height:150,background:'#f3f6fa',display:'flex',alignItems:'center',justifyContent:'center',color:'#94a3b8'}}>Cover image</div>}
    <div style={{padding:16}}>
      {p.date && <div style={{fontSize:12,color:'#6b7280',marginBottom:6}}>{p.date}</div>}
      <div style={{fontSize:20,fontWeight:800,color:'#111827',marginBottom:8}}>{p.title||''}</div>
      <div style={{fontSize:14,color:'#4b5563',lineHeight:1.7,marginBottom:p.url?12:0,whiteSpace:'pre-wrap'}}>{p.excerpt||''}</div>
      {p.url && p.linkLabel !== '' ? <a href={p.url} target="_blank" rel="noopener noreferrer" onClick={e=>e.stopPropagation()} style={{color:'#2563eb',fontWeight:700,textDecoration:'none'}}>{p.linkLabel ?? 'Read more →'}</a> : null}
    </div>
  </div>;
}
