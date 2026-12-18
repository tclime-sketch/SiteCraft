import type { Block } from '../../../types/blocks';
export default function FeatureGridBlock({ block }: { block: Block<'featureGrid'> }) {
  const p: any = block.props; const items = Array.isArray(p.items)?p.items:[]; const cols=Math.max(1,Math.min(4,Number(p.columns)||3));
  return <div style={{ display:'grid', gridTemplateColumns:`repeat(${cols},1fr)`, gap:16 }}>
    {items.map((it:any,i:number)=>(<div key={i} style={{ padding:20, border:'1px solid #e5eaf1', borderRadius:14, background:'#fff' }}>
      <div style={{ fontSize:28, marginBottom:10 }}>{it.icon||'★'}</div>
      <div style={{ fontSize:18, fontWeight:700, color:'#111827', marginBottom:6 }}>{it.title||''}</div>
      <div style={{ fontSize:14, color:'#4b5563', lineHeight:1.7, whiteSpace:'pre-wrap' }}>{it.text||''}</div>
    </div>))}
  </div>;
}
