import type { Block } from '../../../types/blocks';
export default function BannerBlock({ block }: { block: Block<'banner'> }) {
  const p: any = block.props;
  return (
    <div style={{ position:'relative', minHeight:p.height||360, borderRadius:16, overflow:'hidden', background:'#1f2937', display:'flex', alignItems:'center', justifyContent:'center', padding:32 }}>
      {p.imageSrc ? <img src={p.imageSrc} alt="" style={{ position:'absolute', inset:0, width:'100%', height:'100%', objectFit:'cover' }} draggable={false} /> : null}
      <div style={{ position:'absolute', inset:0, background:p.imageSrc?'rgba(0,0,0,0.45)':'linear-gradient(135deg,#1e40af,#0f172a)' }} />
      <div style={{ position:'relative', textAlign:'center', color:p.textColor||'#fff', maxWidth:700 }}>
        <div style={{ fontSize:42, fontWeight:800, lineHeight:1.15, marginBottom:14 }}>{p.title||''}</div>
        <div style={{ fontSize:18, opacity:0.95, lineHeight:1.7, marginBottom:24, whiteSpace:'pre-wrap' }}>{p.subtitle||''}</div>
        {p.buttonLabel ? <a href={p.buttonUrl||'#'} onClick={e=>e.stopPropagation()} style={{ display:'inline-block', background:'#fff', color:'#111827', padding:'12px 22px', borderRadius:10, textDecoration:'none', fontWeight:700 }}>{p.buttonLabel}</a> : null}
      </div>
    </div>
  );
}
