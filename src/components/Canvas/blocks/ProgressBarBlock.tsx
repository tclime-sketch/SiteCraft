import type { Block } from '../../../types/blocks';
export default function ProgressBarBlock({ block }: { block: Block<'progressBar'> }) {
  const p: any = block.props; const v = Math.max(0, Math.min(100, Number(p.value)||0));
  return <div>
    <div style={{ display:'flex', justifyContent:'space-between', marginBottom:6, fontSize:14, color:'#374151', fontWeight:600 }}><span>{p.label||'Progress'}</span><span>{v}%</span></div>
    <div style={{ width:'100%', height:14, background:p.bgColor||'#e5e7eb', borderRadius:999, overflow:'hidden' }}>
      <div style={{ width:`${v}%`, height:'100%', background:p.color||'#2563eb', borderRadius:999 }} />
    </div>
  </div>;
}
