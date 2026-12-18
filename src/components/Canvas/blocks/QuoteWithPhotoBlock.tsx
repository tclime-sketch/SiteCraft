import type { Block } from '../../../types/blocks';
export default function QuoteWithPhotoBlock({ block }: { block: Block<'quoteWithPhoto'> }) {
  const p:any=block.props;
  return <div style={{padding:24,border:'1px solid #e5eaf1',borderRadius:14,background:'#fff'}}>
    <div style={{fontSize:18,lineHeight:1.8,color:'#1f2937',marginBottom:16,whiteSpace:'pre-wrap'}}>“{p.quote||''}”</div>
    <div style={{display:'flex',gap:12,alignItems:'center'}}>
      {p.imageSrc ? <img src={p.imageSrc} alt="" style={{width:48,height:48,borderRadius:999,objectFit:'cover'}} draggable={false}/> : <div style={{width:48,height:48,borderRadius:999,background:'#e5e7eb'}}/>}
      <div><div style={{fontWeight:700,color:'#111827'}}>{p.name||''}</div><div style={{fontSize:13,color:'#6b7280'}}>{p.role||''}</div></div>
    </div>
  </div>;
}
