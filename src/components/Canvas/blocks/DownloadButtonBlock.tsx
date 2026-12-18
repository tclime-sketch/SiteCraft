import type { Block } from '../../../types/blocks';
export default function DownloadButtonBlock({ block }: { block: Block<'downloadButton'> }) {
  const p:any=block.props; const justify=p.align==='center'?'center':p.align==='right'?'flex-end':'flex-start';
  return <div style={{display:'flex',justifyContent:justify}}><a href={p.url||'#'} target="_blank" rel="noopener noreferrer" onClick={e=>e.stopPropagation()} style={{display:'inline-block',padding:'12px 20px',background:p.bgColor||'#111827',color:p.textColor||'#fff',borderRadius:10,textDecoration:'none',fontWeight:700}}>{p.label||'Download'}</a></div>;
}
