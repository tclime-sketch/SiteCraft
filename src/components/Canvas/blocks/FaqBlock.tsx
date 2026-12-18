import type { Block } from '../../../types/blocks';
export default function FaqBlock({ block }: { block: Block<'faq'> }) {
  const p: any = block.props;
  const items = Array.isArray(p.items) ? p.items : [];
  return <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
    {items.map((it:any,i:number)=>(
      <details key={i} style={{ border:'1px solid #e5eaf1', borderRadius:10, padding:'10px 12px', background:'#fff' }}>
        <summary style={{ cursor:'pointer', fontWeight:700, color:p.color||'#1f2937' }}>{it.q || 'Question'}</summary>
        <div style={{ marginTop:8, color:'#4b5563', lineHeight:1.7, whiteSpace:'pre-wrap' }}>{it.a || 'Answer'}</div>
      </details>
    ))}
  </div>;
}
