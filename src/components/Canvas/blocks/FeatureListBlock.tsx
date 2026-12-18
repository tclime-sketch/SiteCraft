import type { Block } from '../../../types/blocks';
export default function FeatureListBlock({ block }: { block: Block<'featureList'> }) {
  const p: any = block.props;
  const items = String(p.items||'').split('\n').map((s:string)=>s.trim()).filter(Boolean);
  return <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
    {items.map((it:string,i:number)=>(<div key={i} style={{ display:'flex', gap:10, alignItems:'flex-start', color:p.color||'#1f2937' }}><span style={{ color:'#16a34a', fontWeight:800 }}>✓</span><span style={{ lineHeight:1.6 }}>{it}</span></div>))}
  </div>;
}
