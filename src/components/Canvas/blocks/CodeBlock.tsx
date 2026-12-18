import type { Block } from '../../../types/blocks';
export default function CodeBlock({ block }: { block: Block<'codeBlock'> }) {
  const p: any = block.props;
  return <div style={{ background:'#0f172a', color:'#e5eefb', borderRadius:10, overflow:'hidden', border:'1px solid #1e293b' }}>
    <div style={{ padding:'8px 12px', background:'#111c33', color:'#93a7c8', fontSize:12, fontWeight:700 }}>{p.language || 'Code'}</div>
    <pre style={{ margin:0, padding:14, overflow:'auto', fontSize:13, lineHeight:1.7, fontFamily:'ui-monospace, SFMono-Regular, Menlo, monospace', whiteSpace:'pre-wrap' }}><code>{p.code||''}</code></pre>
  </div>;
}
