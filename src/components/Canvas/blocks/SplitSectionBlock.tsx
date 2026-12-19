import type { Block } from '../../../types/blocks';
export default function SplitSectionBlock({ block }: { block: Block<'splitSection'> }) {
  const p: any = block.props;
  const img = (
    <div style={{ flex:1, minHeight:260, background:'#f3f6fa', borderRadius:12, overflow:'hidden' }}>
      {p.imageSrc ? <img src={p.imageSrc} alt="" style={{ width:'100%', height:'100%', minHeight:260, objectFit:'cover', display:'block' }} draggable={false} /> : <div style={{ height:'100%', minHeight:260, display:'flex', alignItems:'center', justifyContent:'center', color:'#94a3b8' }}>Image</div>}
    </div>
  );
  const text = (
    <div style={{ flex:1, padding:'10px 0' }}>
      <div style={{ fontSize:32, fontWeight:800, color:'#111827', marginBottom:12, lineHeight:1.2 }}>{p.title||''}</div>
      <div style={{ fontSize:16, color:'#4b5563', lineHeight:1.8, whiteSpace:'pre-wrap', marginBottom:p.buttonLabel?18:0 }}>{p.text||''}</div>
      {p.buttonLabel ? <a href={p.buttonUrl||'#'} onClick={e=>e.stopPropagation()} style={{ display:'inline-block', padding:'11px 18px', background:'#2563eb', color:'#fff', borderRadius:10, textDecoration:'none', fontWeight:700 }}>{p.buttonLabel}</a> : null}
    </div>
  );
  return <div style={{ display:'flex', gap:24, alignItems:'center', background:p.bgColor||'#fff', padding:16, borderRadius:14, flexWrap:'wrap' }}>{p.imageSide==='right' ? <>{text}{img}</> : <>{img}{text}</>}</div>;
}
