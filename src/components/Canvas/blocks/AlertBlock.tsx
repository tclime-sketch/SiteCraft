import type { Block } from '../../../types/blocks';
export default function AlertBlock({ block }: { block: Block<'alert'> }) {
  const p:any=block.props; const map:any={info:['#eff6ff','#bfdbfe','#1e40af'],success:['#ecfdf5','#a7f3d0','#065f46'],warning:['#fffbeb','#fde68a','#92400e'],error:['#fef2f2','#fecaca','#991b1b']};
  const c=map[p.type]||map.info;
  return <div style={{background:c[0],border:`1px solid ${c[1]}`,color:c[2],padding:16,borderRadius:12}}>
    <div style={{fontWeight:800,marginBottom:6}}>{p.title||''}</div>
    <div style={{lineHeight:1.7,whiteSpace:'pre-wrap'}}>{p.text||''}</div>
  </div>;
}
