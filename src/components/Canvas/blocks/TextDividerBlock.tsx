import type { Block } from '../../../types/blocks';
export default function TextDividerBlock({ block }: { block: Block<'textDivider'> }) {
  const p:any=block.props;
  return <div style={{ display:'flex', alignItems:'center', gap:14, color:p.color||'#6b7280' }}>
    <div style={{ flex:1, height:1, background:'#d1d5db' }} />
    <span style={{ fontSize:13, fontWeight:700, letterSpacing:'.04em', textTransform:'uppercase' }}>{p.text||''}</span>
    <div style={{ flex:1, height:1, background:'#d1d5db' }} />
  </div>;
}
