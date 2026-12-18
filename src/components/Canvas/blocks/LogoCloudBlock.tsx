import type { Block } from '../../../types/blocks';
export default function LogoCloudBlock({ block }: { block: Block<'logoCloud'> }) {
  const p:any=block.props; const logos=String(p.logos||'').split('\n').map((s:string)=>s.trim()).filter(Boolean);
  return <div style={{textAlign:'center'}}>
    <div style={{fontSize:13,fontWeight:700,color:'#6b7280',textTransform:'uppercase',letterSpacing:'.06em',marginBottom:14}}>{p.title||''}</div>
    <div style={{display:'flex',gap:16,flexWrap:'wrap',justifyContent:'center'}}>{logos.map((l:string,i:number)=>(<div key={i} style={{padding:'12px 20px',background:'#f8fafc',border:'1px solid #e5eaf1',borderRadius:10,color:'#475569',fontWeight:700}}>{l}</div>))}</div>
  </div>;
}
