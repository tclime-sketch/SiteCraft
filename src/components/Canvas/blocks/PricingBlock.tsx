import type { Block } from '../../../types/blocks';
export default function PricingBlock({ block }: { block: Block<'pricing'> }) {
  const p:any=block.props; const features=String(p.features||'').split('\n').map((s:string)=>s.trim()).filter(Boolean);
  return <div style={{ border:p.highlight?'2px solid #2563eb':'1px solid #e5eaf1', borderRadius:16, padding:24, background:'#fff', boxShadow:p.highlight?'0 8px 24px rgba(37,99,235,0.12)':'none' }}>
    {p.highlight ? <div style={{ display:'inline-block', background:'#e8f0ff', color:'#2563eb', padding:'4px 10px', borderRadius:999, fontSize:12, fontWeight:700, marginBottom:10 }}>Popular</div> : null}
    <div style={{ fontSize:18, fontWeight:700, color:'#111827' }}>{p.plan||'Plan'}</div>
    <div style={{ margin:'10px 0 16px' }}><span style={{ fontSize:36, fontWeight:800, color:'#111827' }}>{p.price||''}</span><span style={{ color:'#6b7280' }}>{p.period||''}</span></div>
    <div style={{ display:'flex', flexDirection:'column', gap:8, marginBottom:18 }}>{features.map((f:string,i:number)=>(<div key={i} style={{ fontSize:14, color:'#374151' }}>✓ {f}</div>))}</div>
    <a href={p.buttonUrl||'#'} onClick={e=>e.stopPropagation()} style={{ display:'block', textAlign:'center', padding:'11px 14px', borderRadius:10, background:p.highlight?'#2563eb':'#f3f4f6', color:p.highlight?'#fff':'#111827', textDecoration:'none', fontWeight:700 }}>{p.buttonLabel||'Choose'}</a>
  </div>;
}
