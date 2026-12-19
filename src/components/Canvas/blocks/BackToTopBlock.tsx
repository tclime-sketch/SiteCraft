import type { Block } from '../../../types/blocks';
export default function BackToTopBlock({ block }: { block: Block<'backToTop'> }) {
  const p: any = block.props;
  return <button type="button" onClick={(e)=>{e.stopPropagation(); window.scrollTo({top:0,behavior:'smooth'});}} style={{padding:'12px 18px',background:p.bgColor||'#111827',color:p.textColor||'#fff',border:'none',borderRadius:10,fontWeight:700,cursor:'pointer'}}>{p.label||'↑ Back to top'}</button>;
}
