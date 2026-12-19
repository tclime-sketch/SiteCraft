import type { Block } from '../../../types/blocks';
export default function HeroBlock({ block }: { block: Block<'hero'> }) {
  const p:any = block.props;
  return <div style={{ background:p.bgColor||'#1e40af', color:p.textColor||'#fff', padding:'48px 32px', borderRadius:16, textAlign:p.align||'center' }}>
    <div style={{ fontSize:40, fontWeight:800, lineHeight:1.15, marginBottom:14 }}>{p.title||''}</div>
    <div style={{ fontSize:18, opacity:0.92, lineHeight:1.7, marginBottom:24, whiteSpace:'pre-wrap' }}>{p.subtitle||''}</div>
    {p.buttonLabel ? <a href={p.buttonUrl||'#'} onClick={e=>e.stopPropagation()} style={{ display:'inline-block', background:'#fff', color:'#1e40af', padding:'12px 22px', borderRadius:10, textDecoration:'none', fontWeight:700 }}>{p.buttonLabel}</a> : null}
  </div>;
}
