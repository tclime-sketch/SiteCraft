import type { Block } from '../../../types/blocks';
export default function CallNowButtonBlock({ block }: { block: Block<'callNowButton'> }) {
  const p:any=block.props; const justify=p.align==='center'?'center':p.align==='right'?'flex-end':'flex-start';
  return <div style={{display:'flex',justifyContent:justify}}><a href={`tel:${String(p.phone||'').replace(/\s+/g,'')}`} onClick={e=>e.stopPropagation()} style={{display:'inline-block',padding:'12px 20px',background:p.bgColor||'#16a34a',color:p.textColor||'#fff',borderRadius:10,textDecoration:'none',fontWeight:700}}>{p.label||'Call now'}</a></div>;
}
