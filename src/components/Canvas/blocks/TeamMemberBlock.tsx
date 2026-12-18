import type { Block } from '../../../types/blocks';
export default function TeamMemberBlock({ block }: { block: Block<'teamMember'> }) {
  const p:any=block.props;
  return <div style={{ border:'1px solid #e5eaf1', borderRadius:14, overflow:'hidden', background:'#fff', textAlign:'center' }}>
    {p.imageSrc ? <img src={p.imageSrc} alt="" style={{ width:'100%', height:220, objectFit:'cover', display:'block' }} draggable={false}/> : <div style={{ height:180, background:'#f3f6fa', display:'flex', alignItems:'center', justifyContent:'center', color:'#94a3b8' }}>Photo</div>}
    <div style={{ padding:16 }}>
      <div style={{ fontSize:18, fontWeight:700, color:'#111827' }}>{p.name||''}</div>
      <div style={{ fontSize:13, color:'#2563eb', fontWeight:600, margin:'4px 0 8px' }}>{p.role||''}</div>
      <div style={{ fontSize:14, color:'#4b5563', lineHeight:1.7, whiteSpace:'pre-wrap' }}>{p.bio||''}</div>
    </div>
  </div>;
}
