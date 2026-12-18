import type { Block } from '../../../types/blocks';
export default function TestimonialBlock({ block }: { block: Block<'testimonial'> }) {
  const p:any=block.props;
  return <div style={{ padding:24, border:'1px solid #e5eaf1', borderRadius:14, background:'#fff', boxShadow:'0 2px 8px rgba(15,23,42,0.05)' }}>
    <div style={{ color:'#f59e0b', fontSize:20, marginBottom:10 }}>★★★★★</div>
    <div style={{ fontSize:17, lineHeight:1.8, color:p.color||'#1f2937', marginBottom:14, whiteSpace:'pre-wrap' }}>"{p.quote||''}"</div>
    <div style={{ fontWeight:700, color:'#111827' }}>{p.name||''}</div>
    <div style={{ fontSize:13, color:'#6b7280' }}>{p.role||''}</div>
  </div>;
}
