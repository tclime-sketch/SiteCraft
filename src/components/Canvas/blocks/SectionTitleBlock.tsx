import type { Block } from '../../../types/blocks';
export default function SectionTitleBlock({ block }: { block: Block<'sectionTitle'> }) {
  const p:any=block.props;
  return <div style={{textAlign:p.align||'center',color:p.color||'#111827'}}><div style={{fontSize:34,fontWeight:800,lineHeight:1.2,marginBottom:8}}>{p.title||''}</div>{p.subtitle?<div style={{fontSize:16,color:'#6b7280',lineHeight:1.7}}>{p.subtitle}</div>:null}</div>;
}
