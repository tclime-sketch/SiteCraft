import type { Block } from '../../../types/blocks';
export default function PdfEmbedBlock({ block }: { block: Block<'pdfEmbed'> }) {
  const p:any=block.props;
  return <div style={{border:'1px solid #e5eaf1',borderRadius:10,overflow:'hidden',background:'#f8fafc'}}>{p.url ? <iframe src={p.url} title="PDF" style={{width:'100%',height:p.height||500,border:0,display:'block'}} /> : <div style={{height:200,display:'flex',alignItems:'center',justifyContent:'center',color:'#6b7280'}}>PDF URL</div>}</div>;
}
