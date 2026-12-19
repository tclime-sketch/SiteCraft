import type { Block } from '../../../types/blocks';
export default function NewsletterBlock({ block }: { block: Block<'newsletter'> }) {
  const p:any=block.props;
  return <div style={{background:p.bgColor||'#f8fafc',border:'1px solid #e5eaf1',borderRadius:14,padding:24,textAlign:'center'}}>
    <div style={{fontSize:24,fontWeight:800,color:'#111827',marginBottom:8}}>{p.title||''}</div>
    <div style={{fontSize:15,color:'#4b5563',marginBottom:16}}>{p.text||''}</div>
    <div style={{display:'flex',gap:8,justifyContent:'center',flexWrap:'wrap'}}>
      <input placeholder={p.emailPlaceholder ?? 'Your email'} readOnly style={{padding:'10px 12px',border:'1px solid #d1d5db',borderRadius:8,minWidth:220}}/>
      <button type="button" style={{padding:'10px 16px',background:'#2563eb',color:'#fff',border:'none',borderRadius:8,fontWeight:700}}>{p.buttonLabel||'Subscribe'}</button>
    </div>
    <div style={{marginTop:8,fontSize:12,color:'#6b7280'}}>Sends to: {p.emailTo||''}</div>
  </div>;
}
