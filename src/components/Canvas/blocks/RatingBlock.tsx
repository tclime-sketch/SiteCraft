import type { Block } from '../../../types/blocks';
export default function RatingBlock({ block }: { block: Block<'rating'> }) {
  const p:any=block.props; const r=Math.max(0,Math.min(5,Number(p.rating)||0));
  return <div style={{padding:20,border:'1px solid #e5eaf1',borderRadius:14,background:'#fff'}}>
    <div style={{fontSize:24,color:'#f59e0b',marginBottom:8}}>{'★'.repeat(r)}{'☆'.repeat(5-r)}</div>
    <div style={{fontWeight:700,fontSize:18,color:'#111827',marginBottom:6}}>{p.title||''}</div>
    <div style={{fontSize:14,color:'#4b5563',lineHeight:1.7,whiteSpace:'pre-wrap'}}>{p.text||''}</div>
  </div>;
}
