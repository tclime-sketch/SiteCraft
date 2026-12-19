import type { Block } from '../../../types/blocks';
export default function PortfolioCardBlock({ block }: { block: Block<'portfolioCard'> }) {
  const p:any=block.props;
  return <div style={{border:'1px solid #e5eaf1',borderRadius:14,overflow:'hidden',background:'#fff'}}>
    {p.imageSrc ? <img src={p.imageSrc} alt="" style={{width:'100%',height:200,objectFit:'cover',display:'block'}} draggable={false}/> : <div style={{height:160,background:'#f3f6fa',display:'flex',alignItems:'center',justifyContent:'center',color:'#94a3b8'}}>Project image</div>}
    <div style={{padding:16}}>
      <div style={{fontSize:12,color:'#2563eb',fontWeight:700,textTransform:'uppercase',marginBottom:6}}>{p.category||''}</div>
      <div style={{fontSize:20,fontWeight:800,color:'#111827',marginBottom:8}}>{p.title||''}</div>
      <div style={{fontSize:14,color:'#4b5563',lineHeight:1.7,marginBottom:p.url?12:0,whiteSpace:'pre-wrap'}}>{p.description||''}</div>
      {p.url && p.linkLabel !== '' ? <a href={p.url} target="_blank" rel="noopener noreferrer" onClick={e=>e.stopPropagation()} style={{color:'#2563eb',fontWeight:700,textDecoration:'none'}}>{p.linkLabel ?? 'View project →'}</a> : null}
    </div>
  </div>;
}
