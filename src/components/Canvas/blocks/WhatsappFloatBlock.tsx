import type { Block } from '../../../types/blocks';
export default function WhatsappFloatBlock({ block }: { block: Block<'whatsappFloat'> }) {
  const p:any=block.props; const url=`https://wa.me/${String(p.phone||'').replace(/[^0-9]/g,'')}?text=${encodeURIComponent(p.message||'')}`;
  return <a href={url} target="_blank" rel="noopener noreferrer" onClick={e=>e.stopPropagation()} style={{display:'inline-flex',alignItems:'center',gap:8,padding:'12px 18px',background:'#16a34a',color:'#fff',borderRadius:999,textDecoration:'none',fontWeight:700,boxShadow:'0 8px 20px rgba(22,163,74,0.25)'}}>💬 {p.label||'WhatsApp'}</a>;
}
