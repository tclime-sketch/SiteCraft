import type { Block } from '../../../types/blocks';
export default function BadgeBlock({ block }: { block: Block<'badge'> }) {
  const p:any=block.props; const justify=p.align==='center'?'center':p.align==='right'?'flex-end':'flex-start';
  return <div style={{display:'flex',justifyContent:justify}}><span style={{display:'inline-block',padding:'6px 12px',borderRadius:999,background:p.bgColor||'#dbeafe',color:p.textColor||'#1d4ed8',fontSize:12,fontWeight:800,letterSpacing:'.04em'}}>{p.text||'BADGE'}</span></div>;
}
