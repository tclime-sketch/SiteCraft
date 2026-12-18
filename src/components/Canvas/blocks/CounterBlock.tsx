import type { Block } from '../../../types/blocks';
export default function CounterBlock({ block }: { block: Block<'counter'> }) {
  const p:any=block.props;
  return <div style={{textAlign:'center',padding:16}}><div style={{fontSize:48,fontWeight:800,color:p.color||'#2563eb',lineHeight:1}}>{p.value||'0'}</div><div style={{marginTop:10,fontSize:15,color:'#6b7280',fontWeight:600}}>{p.label||''}</div></div>;
}
