import type { Block } from '../../../types/blocks';
export default function MapBlock({ block }: { block: Block<'map'> }) {
  const p:any=block.props;
  return <div style={{borderRadius:10,overflow:'hidden',border:'1px solid #e5eaf1',background:'#f8fafc'}}>{p.embedUrl ? <iframe src={p.embedUrl} title="Map" style={{width:'100%',height:p.height||320,border:0,display:'block'}} loading="lazy" /> : <div style={{height:p.height||320,display:'flex',alignItems:'center',justifyContent:'center',color:'#6b7280'}}>Map embed URL</div>}</div>;
}
