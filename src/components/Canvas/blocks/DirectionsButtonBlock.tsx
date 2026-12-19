import type { Block } from '../../../types/blocks';
export default function DirectionsButtonBlock({ block }: { block: Block<'directionsButton'> }) {
  const p:any=block.props; const justify=p.align==='center'?'center':p.align==='right'?'flex-end':'flex-start';
  const url=`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.address||'')}`;
  return <div style={{display:'flex',justifyContent:justify}}><a href={url} target="_blank" rel="noopener noreferrer" onClick={e=>e.stopPropagation()} style={{display:'inline-block',padding:'12px 20px',background:p.bgColor||'#2563eb',color:p.textColor||'#fff',borderRadius:10,textDecoration:'none',fontWeight:700}}>📍 {p.label||'Get directions'}</a></div>;
}
