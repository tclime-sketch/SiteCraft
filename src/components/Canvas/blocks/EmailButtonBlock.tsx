import type { Block } from '../../../types/blocks';
export default function EmailButtonBlock({ block }: { block: Block<'emailButton'> }) {
  const p:any=block.props; const justify=p.align==='center'?'center':p.align==='right'?'flex-end':'flex-start';
  const href=`mailto:${p.email||''}?subject=${encodeURIComponent(p.subject||'')}`;
  return <div style={{display:'flex',justifyContent:justify}}><a href={href} onClick={e=>e.stopPropagation()} style={{display:'inline-block',padding:'12px 20px',background:p.bgColor||'#2563eb',color:p.textColor||'#fff',borderRadius:10,textDecoration:'none',fontWeight:700}}>{p.label||'Send email'}</a></div>;
}
