import type { Block } from '../../../types/blocks';
export default function AnnouncementBarBlock({ block }: { block: Block<'announcementBar'> }) {
  const p:any=block.props;
  return <div style={{ background:p.bgColor||'#2563eb', color:p.textColor||'#fff', padding:'12px 16px', borderRadius:10, display:'flex', gap:10, alignItems:'center', justifyContent:'center', flexWrap:'wrap', fontSize:14, fontWeight:600 }}>
    <span>{p.text||''}</span>
    {p.linkLabel ? <a href={p.linkUrl||'#'} onClick={e=>e.stopPropagation()} style={{ color:p.textColor||'#fff', textDecoration:'underline' }}>{p.linkLabel}</a> : null}
  </div>;
}
