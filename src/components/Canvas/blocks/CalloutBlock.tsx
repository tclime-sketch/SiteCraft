import type { Block } from '../../../types/blocks';
export default function CalloutBlock({ block }: { block: Block<'callout'> }) {
  const p:any=block.props;
  return <div style={{background:p.bgColor||'#f0f9ff',border:'1px solid #dbeafe',borderRadius:14,padding:24,display:'flex',gap:16,alignItems:'flex-start'}}>
    <div style={{fontSize:30}}>{p.icon||'💡'}</div>
    <div style={{flex:1}}><div style={{fontSize:20,fontWeight:800,color:'#111827',marginBottom:6}}>{p.title||''}</div><div style={{fontSize:15,color:'#4b5563',lineHeight:1.7,marginBottom:p.buttonLabel?14:0,whiteSpace:'pre-wrap'}}>{p.text||''}</div>{p.buttonLabel ? <a href={p.buttonUrl||'#'} target="_blank" rel="noopener noreferrer" onClick={e=>e.stopPropagation()} style={{display:'inline-block',padding:'10px 16px',background:'#2563eb',color:'#fff',borderRadius:10,textDecoration:'none',fontWeight:700}}>{p.buttonLabel}</a>:null}</div>
  </div>;
}
