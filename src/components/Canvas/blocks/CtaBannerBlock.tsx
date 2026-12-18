import type { Block } from '../../../types/blocks';
export default function CtaBannerBlock({ block }: { block: Block<'ctaBanner'> }) {
  const p:any=block.props;
  return <div style={{ background:p.bgColor||'#2563eb', color:p.textColor||'#fff', padding:'28px 24px', borderRadius:14, display:'flex', alignItems:'center', justifyContent:'space-between', gap:16, flexWrap:'wrap' }}>
    <div><div style={{ fontSize:28, fontWeight:800, marginBottom:6 }}>{p.title||''}</div><div style={{ opacity:0.92 }}>{p.text||''}</div></div>
    {p.buttonLabel ? <a href={p.buttonUrl||'#'} onClick={e=>e.stopPropagation()} style={{ background:'#fff', color:'#111827', padding:'11px 18px', borderRadius:10, textDecoration:'none', fontWeight:700 }}>{p.buttonLabel}</a> : null}
  </div>;
}
