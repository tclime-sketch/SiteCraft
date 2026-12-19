import type { Block } from '../../../types/blocks';
export default function WhatsappButtonBlock({ block }: { block: Block<'whatsappButton'> }) {
  const p:any=block.props; const justify=p.align==='center'?'center':p.align==='right'?'flex-end':'flex-start';
  const url=`https://wa.me/${String(p.phone||'').replace(/[^0-9]/g,'')}?text=${encodeURIComponent(p.message||'')}`;
  return <div style={{display:'flex',justifyContent:justify}}><a href={url} target="_blank" rel="noopener noreferrer" onClick={e=>e.stopPropagation()} style={{display:'inline-block',padding:'12px 20px',background:'#16a34a',color:'#fff',borderRadius:10,textDecoration:'none',fontWeight:700}}>{p.label||'WhatsApp'}</a></div>;
}
